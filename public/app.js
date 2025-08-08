class WebRTCVideoChat {
    constructor() {
        this.socket = io();
        this.peerConnection = null;
        this.localStream = null;
        this.remoteStream = null;
        this.roomId = null;
        this.isVideoEnabled = true;
        this.isAudioEnabled = true;
        
        this.initializeElements();
        this.bindEvents();
        this.setupSocketEvents();
    }

    initializeElements() {
        // DOM要素の取得
        this.joinSection = document.getElementById('join-section');
        this.videoSection = document.getElementById('video-section');
        this.roomIdInput = document.getElementById('room-id');
        this.joinBtn = document.getElementById('join-btn');
        this.localVideo = document.getElementById('local-video');
        this.remoteVideo = document.getElementById('remote-video');
        this.toggleVideoBtn = document.getElementById('toggle-video');
        this.toggleAudioBtn = document.getElementById('toggle-audio');
        this.leaveBtn = document.getElementById('leave-btn');
        this.connectionStatus = document.getElementById('connection-status');
        this.roomInfo = document.getElementById('room-info');
    }

    bindEvents() {
        // ボタンイベントの設定
        this.joinBtn.addEventListener('click', () => this.joinRoom());
        this.toggleVideoBtn.addEventListener('click', () => this.toggleVideo());
        this.toggleAudioBtn.addEventListener('click', () => this.toggleAudio());
        this.leaveBtn.addEventListener('click', () => this.leaveRoom());
        
        // Enterキーでルーム参加
        this.roomIdInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.joinRoom();
            }
        });
    }

    setupSocketEvents() {
        // Socket.IOイベントの設定
        this.socket.on('user-joined', (userId) => {
            console.log('New user joined:', userId);
            this.createPeerConnection();
        });

        this.socket.on('offer', async (data) => {
            console.log('Received offer from:', data.from);
            await this.handleOffer(data.offer, data.from);
        });

        this.socket.on('answer', async (data) => {
            console.log('Received answer from:', data.from);
            await this.handleAnswer(data.answer);
        });

        this.socket.on('ice-candidate', async (data) => {
            console.log('Received ICE candidate from:', data.from);
            await this.handleIceCandidate(data.candidate);
        });

        this.socket.on('user-left', (userId) => {
            console.log('User left:', userId);
            this.handleUserLeft();
        });
    }

    async joinRoom() {
        const roomId = this.roomIdInput.value.trim();
        if (!roomId) {
            alert('ルームIDを入力してください');
            return;
        }

        this.roomId = roomId;
        
        try {
            // ローカルメディアストリームの取得
            this.localStream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true
            });

            // ローカルビデオの設定
            this.localVideo.srcObject = this.localStream;

            // ルームに参加
            this.socket.emit('join', roomId);

            // UIの切り替え
            this.joinSection.classList.add('hidden');
            this.videoSection.classList.remove('hidden');
            this.updateRoomInfo();

            this.updateConnectionStatus('connecting');

        } catch (error) {
            console.error('Error accessing media devices:', error);
            alert('カメラやマイクへのアクセスが拒否されました。ブラウザの設定を確認してください。');
        }
    }

    createPeerConnection() {
        const configuration = {
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' }
            ]
        };

        this.peerConnection = new RTCPeerConnection(configuration);

        // ローカルストリームを追加
        this.localStream.getTracks().forEach(track => {
            this.peerConnection.addTrack(track, this.localStream);
        });

        // リモートストリームの処理
        this.peerConnection.ontrack = (event) => {
            console.log('Received remote stream');
            this.remoteStream = event.streams[0];
            this.remoteVideo.srcObject = this.remoteStream;
        };

        // ICE candidateの処理
        this.peerConnection.onicecandidate = (event) => {
            if (event.candidate) {
                this.socket.emit('ice-candidate', {
                    target: this.socket.id,
                    candidate: event.candidate
                });
            }
        };

        // 接続状態の監視
        this.peerConnection.onconnectionstatechange = () => {
            console.log('Connection state:', this.peerConnection.connectionState);
            if (this.peerConnection.connectionState === 'connected') {
                this.updateConnectionStatus('connected');
            } else if (this.peerConnection.connectionState === 'failed') {
                this.updateConnectionStatus('disconnected');
            }
        };

        // Offerの作成と送信
        this.createOffer();
    }

    async createOffer() {
        try {
            const offer = await this.peerConnection.createOffer();
            await this.peerConnection.setLocalDescription(offer);
            
            this.socket.emit('offer', {
                target: this.socket.id,
                offer: offer
            });
        } catch (error) {
            console.error('Error creating offer:', error);
        }
    }

    async handleOffer(offer, from) {
        try {
            if (!this.peerConnection) {
                this.createPeerConnection();
            }

            await this.peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
            const answer = await this.peerConnection.createAnswer();
            await this.peerConnection.setLocalDescription(answer);

            this.socket.emit('answer', {
                target: from,
                answer: answer
            });
        } catch (error) {
            console.error('Error handling offer:', error);
        }
    }

    async handleAnswer(answer) {
        try {
            await this.peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
        } catch (error) {
            console.error('Error handling answer:', error);
        }
    }

    async handleIceCandidate(candidate) {
        try {
            if (this.peerConnection) {
                await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
            }
        } catch (error) {
            console.error('Error handling ICE candidate:', error);
        }
    }

    handleUserLeft() {
        if (this.remoteVideo.srcObject) {
            this.remoteVideo.srcObject = null;
        }
        this.updateConnectionStatus('disconnected');
    }

    toggleVideo() {
        const videoTrack = this.localStream.getVideoTracks()[0];
        if (videoTrack) {
            videoTrack.enabled = !videoTrack.enabled;
            this.isVideoEnabled = videoTrack.enabled;
            
            const btn = this.toggleVideoBtn;
            const text = btn.querySelector('.text');
            const icon = btn.querySelector('.icon');
            
            if (this.isVideoEnabled) {
                text.textContent = 'ビデオ停止';
                icon.textContent = '📹';
                btn.classList.remove('active');
            } else {
                text.textContent = 'ビデオ開始';
                icon.textContent = '🚫';
                btn.classList.add('active');
            }
        }
    }

    toggleAudio() {
        const audioTrack = this.localStream.getAudioTracks()[0];
        if (audioTrack) {
            audioTrack.enabled = !audioTrack.enabled;
            this.isAudioEnabled = audioTrack.enabled;
            
            const btn = this.toggleAudioBtn;
            const text = btn.querySelector('.text');
            const icon = btn.querySelector('.icon');
            
            if (this.isAudioEnabled) {
                text.textContent = 'マイク停止';
                icon.textContent = '🎤';
                btn.classList.remove('active');
            } else {
                text.textContent = 'マイク開始';
                icon.textContent = '🚫';
                btn.classList.add('active');
            }
        }
    }

    leaveRoom() {
        // ストリームの停止
        if (this.localStream) {
            this.localStream.getTracks().forEach(track => track.stop());
        }

        // PeerConnectionの切断
        if (this.peerConnection) {
            this.peerConnection.close();
            this.peerConnection = null;
        }

        // Socket.IOの切断
        this.socket.disconnect();

        // UIのリセット
        this.joinSection.classList.remove('hidden');
        this.videoSection.classList.add('hidden');
        this.roomIdInput.value = '';
        this.localVideo.srcObject = null;
        this.remoteVideo.srcObject = null;

        // ページをリロードして新しい接続を作成
        location.reload();
    }

    updateConnectionStatus(status) {
        const statusDot = this.connectionStatus.querySelector('.status-dot');
        const statusText = this.connectionStatus.querySelector('.status-text');
        
        statusDot.className = `status-dot ${status}`;
        
        switch (status) {
            case 'connecting':
                statusText.textContent = '接続中...';
                break;
            case 'connected':
                statusText.textContent = '接続済み';
                break;
            case 'disconnected':
                statusText.textContent = '切断されました';
                break;
        }
    }

    updateRoomInfo() {
        const roomIdElement = this.roomInfo.querySelector('.room-id');
        roomIdElement.textContent = `ルーム: ${this.roomId}`;
    }
}

// アプリケーションの初期化
document.addEventListener('DOMContentLoaded', () => {
    new WebRTCVideoChat();
});
