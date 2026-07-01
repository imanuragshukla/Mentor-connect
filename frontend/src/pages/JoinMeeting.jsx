import React, { useEffect, useRef, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { AuthContext } from '../context/AuthContext';
import { Mic, MicOff, Video, VideoOff, PhoneOff } from 'lucide-react';

const STUN_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ]
};

const JoinMeeting = () => {
  const { roomId } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [stream, setStream] = useState(null);
  const [micEnabled, setMicEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [peerConnected, setPeerConnected] = useState(false);

  const localVideoRef = useRef();
  const remoteVideoRef = useRef();
  const socketRef = useRef();
  const peerConnectionRef = useRef();

  useEffect(() => {
    let ignore = false;
    let localStream = null;
    let socket = null;
    let pc = null;

    // Connect to Socket.IO dynamically based on current host or production URL
    const backendUrl = import.meta.env.VITE_BACKEND_URL || `http://${window.location.hostname}:5000`;
    socket = io(backendUrl);
    socketRef.current = socket;

    // Check if browser supports mediaDevices (requires HTTPS or localhost)
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("Browser security blocks camera access on non-HTTPS network IPs. Please test by opening two browser windows on your PC (one normal, one Incognito) using localhost!");
      return;
    }

    // Get User Media
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then((currentStream) => {
        if (ignore) {
          // The component unmounted before this promise resolved! Clean it up immediately.
          currentStream.getTracks().forEach(track => track.stop());
          return;
        }
        
        localStream = currentStream;
        setStream(currentStream);
        
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = currentStream;
        }

        // Join Room
        socket.emit('join-room', roomId, user._id);

        socket.on('user-connected', (userId) => {
          console.log('User connected:', userId);
          setPeerConnected(true);
          pc = createPeerConnection(userId, currentStream);
          peerConnectionRef.current = pc;
          
          // Create offer
          pc.createOffer()
            .then(offer => {
              return pc.setLocalDescription(offer).then(() => offer);
            })
            .then(offer => {
              socket.emit('offer', offer, userId);
            })
            .catch(e => console.error('Failed to create offer', e));
        });

        socket.on('offer', async (offer, senderId) => {
          console.log('Received offer');
          setPeerConnected(true);
          pc = createPeerConnection(senderId, currentStream);
          peerConnectionRef.current = pc;

          try {
            await pc.setRemoteDescription(new RTCSessionDescription(offer));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            socket.emit('answer', answer, senderId);
          } catch (e) {
            console.error('Failed to handle received offer', e);
          }
        });

        socket.on('answer', async (answer, senderId) => {
          console.log('Received answer');
          if (peerConnectionRef.current) {
            await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(answer));
          }
        });

        socket.on('ice-candidate', async (candidate, senderId) => {
          if (peerConnectionRef.current) {
            try {
              await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
            } catch (e) {
              console.error('Error adding received ice candidate', e);
            }
          }
        });

        socket.on('user-disconnected', (userId) => {
          console.log('User disconnected', userId);
          setPeerConnected(false);
          if (peerConnectionRef.current) {
            peerConnectionRef.current.close();
            peerConnectionRef.current = null;
          }
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = null;
          }
        });
      })
      .catch((err) => {
        if (!ignore) {
          console.error("Failed to get local stream", err);
          alert("Failed to access camera and microphone.");
        }
      });

    return () => {
      ignore = true;
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
      }
      if (socket) {
        socket.disconnect();
      }
    };
  }, [roomId, user._id]);

  const createPeerConnection = (receiverId, currentStream) => {
    const pc = new RTCPeerConnection(STUN_SERVERS);

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socketRef.current.emit('ice-candidate', event.candidate, receiverId);
      }
    };

    pc.ontrack = (event) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };

    currentStream.getTracks().forEach((track) => {
      pc.addTrack(track, currentStream);
    });

    return pc;
  };

  // Helper functions now only create the PC. 
  // Offer/Answer generation is handled directly inside the useEffect closure 
  // to avoid state dependency issues during Strict Mode mounts.

  const toggleMic = () => {
    if (stream) {
      stream.getAudioTracks()[0].enabled = !micEnabled;
      setMicEnabled(!micEnabled);
    }
  };

  const toggleVideo = () => {
    if (stream) {
      stream.getVideoTracks()[0].enabled = !videoEnabled;
      setVideoEnabled(!videoEnabled);
    }
  };

  const leaveMeeting = () => {
    navigate('/dashboard/sessions');
  };

  return (
    <div className="h-screen bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="h-16 bg-gray-900 border-b border-gray-800 flex items-center px-6 justify-between text-white">
        <div className="font-bold text-lg">Meeting Room</div>
        <div className="text-sm bg-gray-800 px-3 py-1 rounded text-gray-300">
          {peerConnected ? 'Connected' : 'Waiting for others to join...'}
        </div>
      </div>

      {/* Videos */}
      <div className="flex-1 p-4 flex flex-col md:flex-row gap-4 justify-center items-center">
        {/* Local Video */}
        <div className="relative w-full md:w-1/2 max-w-2xl bg-black rounded-lg overflow-hidden border-2 border-gray-800 aspect-video flex items-center justify-center">
          <video 
            playsInline 
            muted 
            ref={localVideoRef} 
            autoPlay 
            className={`w-full h-full object-cover ${videoEnabled ? '' : 'hidden'}`} 
            style={{ transform: 'scaleX(-1)' }}
          />
          {!videoEnabled && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
              <div className="h-20 w-20 rounded-full bg-gray-700 flex items-center justify-center text-white text-3xl font-bold">
                {user?.name?.charAt(0) || 'You'}
              </div>
            </div>
          )}
          <div className="absolute bottom-4 left-4 bg-black/50 px-2 py-1 rounded text-white text-sm">
            You
          </div>
        </div>

        {/* Remote Video */}
        <div className="relative w-full md:w-1/2 max-w-2xl bg-black rounded-lg overflow-hidden border-2 border-gray-800 aspect-video flex items-center justify-center">
          <video 
            playsInline 
            ref={remoteVideoRef} 
            autoPlay 
            className={`w-full h-full object-cover ${peerConnected ? '' : 'hidden'}`}
          />
          {!peerConnected && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-800 flex-col">
              <div className="animate-pulse h-20 w-20 rounded-full bg-gray-700 mb-4"></div>
              <p className="text-gray-400">Waiting for peer...</p>
            </div>
          )}
          {peerConnected && (
            <div className="absolute bottom-4 left-4 bg-black/50 px-2 py-1 rounded text-white text-sm">
              Peer
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="h-20 bg-gray-900 border-t border-gray-800 flex items-center justify-center gap-6">
        <button 
          onClick={toggleMic}
          className={`h-12 w-12 rounded-full flex items-center justify-center transition-colors ${
            micEnabled ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-red-500 hover:bg-red-600 text-white'
          }`}
        >
          {micEnabled ? <Mic /> : <MicOff />}
        </button>
        
        <button 
          onClick={toggleVideo}
          className={`h-12 w-12 rounded-full flex items-center justify-center transition-colors ${
            videoEnabled ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-red-500 hover:bg-red-600 text-white'
          }`}
        >
          {videoEnabled ? <Video /> : <VideoOff />}
        </button>

        <button 
          onClick={leaveMeeting}
          className="h-12 px-6 rounded-full flex items-center justify-center bg-red-600 hover:bg-red-700 text-white font-medium gap-2 transition-colors"
        >
          <PhoneOff className="h-5 w-5" /> Leave
        </button>
      </div>
    </div>
  );
};

export default JoinMeeting;
