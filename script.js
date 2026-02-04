
        const chatArea = document.getElementById('chatArea');
        const messageInput = document.getElementById('messageInput');
        const typingIndicator = document.getElementById('typingIndicator');
        const voiceBtn = document.getElementById('voiceBtn');
        const voiceFeedback = document.getElementById('voiceFeedback');
        const cameraModal = document.getElementById('cameraModal');
        const cameraVideo = document.getElementById('cameraVideo');
        const cameraCanvas = document.getElementById('cameraCanvas');
        const capturedImage = document.getElementById('capturedImage');

        let recognition = null;
        let isListening = false;
        let cameraStream = null;
        let capturedPhotoData = null;

        // Initialize Speech Recognition
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = false;
            recognition.lang = 'en-US';

            recognition.onstart = function() {
                isListening = true;
                voiceBtn.classList.add('active');
                voiceFeedback.classList.add('active');
            };

            recognition.onresult = function(event) {
                const transcript = event.results[0][0].transcript;
                messageInput.value = transcript;
                voiceFeedback.classList.remove('active');
                voiceBtn.classList.remove('active');
                
                // Auto-send after voice input
                setTimeout(() => {
                    sendMessage();
                }, 500);
            };

            recognition.onerror = function(event) {
                console.error('Speech recognition error:', event.error);
                voiceFeedback.textContent = '😕 Oops! Try again or type instead';
                setTimeout(() => {
                    voiceFeedback.classList.remove('active');
                    voiceBtn.classList.remove('active');
                }, 2000);
                isListening = false;
            };

            recognition.onend = function() {
                isListening = false;
                voiceBtn.classList.remove('active');
                setTimeout(() => {
                    voiceFeedback.classList.remove('active');
                }, 1000);
            };
        }

        function startVoiceInput() {
            if (!recognition) {
                addMessage("Voice input isn't available on this device, but you can type your message! 😊", 'buddy');
                return;
            }

            if (isListening) {
                recognition.stop();
                return;
            }

            try {
                recognition.start();
            } catch (error) {
                console.error('Error starting recognition:', error);
            }
        }

        async function openCamera() {
            try {
                cameraModal.classList.add('active');
                
                // Reset camera UI
                cameraVideo.style.display = 'block';
                capturedImage.style.display = 'none';
                document.getElementById('captureBtn').style.display = 'inline-block';
                document.getElementById('retakeBtn').style.display = 'none';
                document.getElementById('usePhotoBtn').style.display = 'none';

                // Request camera access
                cameraStream = await navigator.mediaDevices.getUserMedia({ 
                    video: { 
                        facingMode: 'environment', // Use back camera on mobile
                        width: { ideal: 1280 },
                        height: { ideal: 720 }
                    } 
                });
                cameraVideo.srcObject = cameraStream;
            } catch (error) {
                console.error('Error accessing camera:', error);
                closeCamera();
                addMessage("I couldn't access the camera. That's okay! You can describe what happened instead. 😊", 'buddy');
            }
        }

        function closeCamera() {
            if (cameraStream) {
                cameraStream.getTracks().forEach(track => track.stop());
                cameraStream = null;
            }
            cameraModal.classList.remove('active');
            capturedPhotoData = null;
        }

        function capturePhoto() {
            const context = cameraCanvas.getContext('2d');
            cameraCanvas.width = cameraVideo.videoWidth;
            cameraCanvas.height = cameraVideo.videoHeight;
            
            context.drawImage(cameraVideo, 0, 0, cameraCanvas.width, cameraCanvas.height);
            
            capturedPhotoData = cameraCanvas.toDataURL('image/jpeg', 0.8);
            capturedImage.src = capturedPhotoData;
            
            // Show preview
            cameraVideo.style.display = 'none';
            capturedImage.style.display = 'block';
            document.getElementById('captureBtn').style.display = 'none';
            document.getElementById('retakeBtn').style.display = 'inline-block';
            document.getElementById('usePhotoBtn').style.display = 'inline-block';
        }

        function retakePhoto() {
            cameraVideo.style.display = 'block';
            capturedImage.style.display = 'none';
            document.getElementById('captureBtn').style.display = 'inline-block';
            document.getElementById('retakeBtn').style.display = 'none';
            document.getElementById('usePhotoBtn').style.display = 'none';
            capturedPhotoData = null;
        }

        function usePhoto() {
            if (!capturedPhotoData) return;

            closeCamera();
            
            // Add photo to chat
            const messageDiv = document.createElement('div');
            messageDiv.className = 'message user';
            const bubbleDiv = document.createElement('div');
            bubbleDiv.className = 'message-bubble';
            bubbleDiv.innerHTML = '📷 Here\'s a photo of my owie<br><img src="' + capturedPhotoData + '" style="max-width: 200px; border-radius: 12px; margin-top: 10px;">';
            messageDiv.appendChild(bubbleDiv);
            chatArea.insertBefore(messageDiv, typingIndicator);
            chatArea.scrollTop = chatArea.scrollHeight;

            // Respond to photo
            showTyping();
            setTimeout(() => {
                hideTyping();
                addMessage([
                    "Thanks for showing me! 📸",
                    "Remember, I'm just a helper buddy, not a doctor. Here's what I think:",
                    "🔍 If it looks serious, red, swollen, or really hurts, please show a grown-up RIGHT NOW!",
                    "🩹 If it's a small cut or scrape, we can help you clean it gently.",
                    "💙 You're being so brave by getting help!",
                    "Would you like me to tell you how to take care of it, or should we get an adult?"
                ], 'buddy', true);
            }, 2000);
        }

        const responses = {
            cut: {
                assessment: "Okay, let's take care of that cut! First question: Is it bleeding a lot or just a little bit?",
                followUp: {
                    little: [
                        "Great! Here's what we'll do:",
                        "1️⃣ Wash your hands with soap first",
                        "2️⃣ Rinse the cut gently with clean water",
                        "3️⃣ Pat it dry with a clean cloth",
                        "4️⃣ Put on a bandage",
                        "You're being so brave! 🌟 Make sure to tell an adult about it, okay?"
                    ],
                    lot: [
                        "Okay, this needs adult help right away! Here's what to do:",
                        "1️⃣ Press a clean cloth on the cut",
                        "2️⃣ Keep pressing for a few minutes",
                        "3️⃣ Get an adult RIGHT NOW",
                        "You're doing the right thing by getting help! 💪"
                    ]
                }
            },
            bump: {
                message: [
                    "Ouch! Bumps can really hurt. Let me help!",
                    "🧊 Try putting something cold on it (like ice in a cloth)",
                    "🪑 Sit down and rest for a bit",
                    "👀 Tell an adult, especially if:",
                    "• Your head hurts a lot",
                    "• You feel dizzy or sleepy",
                    "• You threw up",
                    "You're being super smart by checking! 🌟"
                ]
            },
            burn: {
                message: [
                    "Burns need special care! Let's help that feel better:",
                    "💧 Run cool (not cold!) water over it for 10 minutes",
                    "🚫 Don't put ice, butter, or cream on it",
                    "👨‍⚕️ Tell an adult RIGHT AWAY",
                    "If the burn is bigger than a coin or has blisters, you need a grown-up NOW!",
                    "You're doing great asking for help! 💙"
                ]
            },
            scared: [
                "It's totally okay to feel scared! Even grown-ups get scared sometimes. 🤗",
                "Let's take some deep breaths together:",
                "Breathe in slowly... 1, 2, 3, 4",
                "Hold it... 1, 2",
                "Breathe out slowly... 1, 2, 3, 4, 5, 6",
                "You're so brave for asking for help. That's what smart kids do! 🌟",
                "Remember: I'm here, and we can find an adult to help too. You're not alone! 💪"
            ]
        };

        function addMessage(text, sender = 'buddy', isArray = false) {
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${sender}`;
            
            if (isArray) {
                const bubbleDiv = document.createElement('div');
                bubbleDiv.className = 'message-bubble';
                bubbleDiv.innerHTML = text.join('<br><br>');
                messageDiv.appendChild(bubbleDiv);
            } else {
                const bubbleDiv = document.createElement('div');
                bubbleDiv.className = 'message-bubble';
                bubbleDiv.textContent = text;
                messageDiv.appendChild(bubbleDiv);
            }
            
            // Remove typing indicator before adding message
            typingIndicator.style.display = 'none';
            chatArea.insertBefore(messageDiv, typingIndicator);
            chatArea.scrollTop = chatArea.scrollHeight;
        }

        function showTyping() {
            typingIndicator.classList.add('active');
            chatArea.scrollTop = chatArea.scrollHeight;
        }

        function hideTyping() {
            typingIndicator.classList.remove('active');
        }

        function selectInjury(type) {
            const labels = {
                cut: '🩹 Cut or Scrape',
                bump: '🤕 Bump or Bruise',
                burn: '🔥 Small Burn',
                other: '💬 Something Else'
            };

            addMessage(labels[type], 'user');
            
            showTyping();
            
            setTimeout(() => {
                hideTyping();
                
                if (type === 'cut') {
                    addMessage(responses.cut.assessment);
                    setTimeout(() => {
                        addQuickReplies(['A little bit', 'A lot!'], ['little', 'lot'], 'cutFollowUp');
                    }, 500);
                } else if (responses[type]) {
                    addMessage(responses[type].message, 'buddy', true);
                } else {
                    addMessage("No problem! Can you tell me what happened? I'm here to help! 😊");
                }
            }, 1500);
        }

        function addQuickReplies(labels, values, context) {
            const repliesDiv = document.createElement('div');
            repliesDiv.className = 'quick-replies';
            repliesDiv.style.marginBottom = '20px';
            
            labels.forEach((label, index) => {
                const btn = document.createElement('button');
                btn.className = 'quick-reply-btn';
                btn.textContent = label;
                btn.onclick = () => handleQuickReply(label, values[index], context);
                repliesDiv.appendChild(btn);
            });
            
            chatArea.insertBefore(repliesDiv, typingIndicator);
            chatArea.scrollTop = chatArea.scrollHeight;
        }

        function handleQuickReply(label, value, context) {
            addMessage(label, 'user');
            
            // Remove quick reply buttons
            const quickReplies = chatArea.querySelectorAll('.quick-replies');
            quickReplies.forEach(qr => qr.remove());
            
            showTyping();
            
            setTimeout(() => {
                hideTyping();
                
                if (context === 'cutFollowUp') {
                    addMessage(responses.cut.followUp[value], 'buddy', true);
                }
            }, 1500);
        }

        function sendMessage() {
            const text = messageInput.value.trim();
            if (!text) return;
            
            addMessage(text, 'user');
            messageInput.value = '';
            
            showTyping();
            
            setTimeout(() => {
                hideTyping();
                
                const lowerText = text.toLowerCase();
                
                if (lowerText.includes('head') || lowerText.includes('dizzy') || lowerText.includes('threw up')) {
                    addMessage("Head injuries can be serious! Please get an adult RIGHT NOW. You're doing the right thing! 🚨", 'buddy');
                } else if (lowerText.includes('bleeding') || lowerText.includes('blood')) {
                    addMessage("If there's a lot of bleeding, press a clean cloth on it and get an adult immediately! If it's just a little, we can help clean it up. Stay calm, you're doing great! 💙", 'buddy');
                } else {
                    addMessage("Thanks for telling me! If it hurts a lot or you're worried, it's always a good idea to tell an adult. They can help make sure you're okay! You're being very brave! 🌟", 'buddy');
                }
            }, 1500);
        }

        function handleKeyPress(event) {
            if (event.key === 'Enter') {
                sendMessage();
            }
        }

        function callForHelp() {
            addMessage("🚨 EMERGENCY - Getting help!", 'user');
            showTyping();
            
            setTimeout(() => {
                hideTyping();
                addMessage("IMPORTANT: If this is a real emergency, call 911 or your local emergency number RIGHT NOW, or find an adult immediately! They can get you the help you need. You're doing the right thing! 💪", 'buddy');
            }, 1000);
        }

        function getAdult() {
            addMessage("👨‍👩‍👧 I need to find an adult", 'user');
            showTyping();
            
            setTimeout(() => {
                hideTyping();
                addMessage("That's a GREAT idea! Look for a parent, teacher, school nurse, or any trusted grown-up nearby. Tell them what happened and they can help! You're being so smart! 🌟", 'buddy');
            }, 1000);
        }

        function feelingScared() {
            addMessage("😰 I'm feeling scared", 'user');
            showTyping();
            
            setTimeout(() => {
                hideTyping();
                addMessage(responses.scared, 'buddy', true);
            }, 1500);
        }