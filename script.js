// public/script.js
document.addEventListener('DOMContentLoaded', () => {
    const chatBox = document.getElementById('chat-box');
    const messageInput = document.getElementById('message-input');
    const sendButton = document.getElementById('send-button');
    
    const attachButton = document.getElementById('attach-button');
    const imageInput = document.getElementById('image-input');
    const previewContainer = document.getElementById('image-preview-container');
    const previewImage = document.getElementById('image-preview');
    const removeImageButton = document.getElementById('remove-image-button');

    let currentImageFile = null;
    let conversationHistory = []; // 1. KHAI BÁO BIẾN LỊCH SỬ

    // (Các hàm xử lý nút đính kèm, chọn file, xóa ảnh giữ nguyên)
    attachButton.addEventListener('click', () => {
        imageInput.click();
    });

    imageInput.addEventListener('change', () => {
        const file = imageInput.files[0];
        if (file) {
            currentImageFile = file;
            const reader = new FileReader();
            reader.onload = (e) => {
                previewImage.src = e.target.result;
            };
            reader.readAsDataURL(file);
            previewContainer.style.display = 'block';
        }
    });

    removeImageButton.addEventListener('click', () => {
        currentImageFile = null;
        imageInput.value = '';
        previewContainer.style.display = 'none';
        previewImage.src = '';
    });


    sendButton.addEventListener('click', sendMessage);
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    async function sendMessage() {
        const messageText = messageInput.value.trim();
        if (messageText === '' && !currentImageFile) return;

        // Chỉ hiển thị text, không hiển thị ảnh trong chat bubble (cho đơn giản)
        displayMessage(messageText, 'user');
        messageInput.value = '';

        const formData = new FormData();
        formData.append('message', messageText);
        
        // 2. Gửi LỊCH SỬ (dưới dạng JSON string)
        formData.append('history', JSON.stringify(conversationHistory));

        if (currentImageFile) {
            formData.append('image', currentImageFile);
        }

        // Xóa ảnh preview sau khi gửi
        if (currentImageFile) {
            removeImageButton.click();
        }

        try {
            const response = await fetch('http://localhost:3000/chat', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error('Lỗi từ server');
            }

            const data = await response.json();
            
            displayMessage(data.reply, 'bot'); // Hiển thị câu trả lời của bot

            // 3. CẬP NHẬT LỊCH SỬ
            // (Lưu cả object tin nhắn của user và bot mà server trả về)
            conversationHistory.push(data.userMessageObject);
            conversationHistory.push(data.botMessageObject);

        } catch (error) {
            console.error('Lỗi:', error);
            displayMessage('Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại.', 'bot');
        }
    }

    function displayMessage(message, sender) {
        // (Hàm này giữ nguyên như cũ)
        const messageElement = document.createElement('div');
        messageElement.classList.add('chat-bubble', sender);
        messageElement.textContent = message;
        chatBox.appendChild(messageElement);
        
        chatBox.scrollTop = chatBox.scrollHeight;
    }
});