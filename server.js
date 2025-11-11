// server.js
const express = require('express');
const { OpenAI } = require('openai');
const dotenv = require('dotenv');
const cors = require('cors');
const multer = require('multer');

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

dotenv.config();

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post('/chat', upload.single('image'), async (req, res) => {
  try {
    const userMessageText = req.body.message; // Lấy tin nhắn text
    const imageFile = req.file; // Lấy file ảnh
    
    // 1. Lấy lịch sử (dưới dạng string) và parse nó
    let history = [];
    if (req.body.history && req.body.history !== '[]') {
        history = JSON.parse(req.body.history);
    }

    // 2. Xây dựng nội dung tin nhắn MỚI của người dùng
    let newUserContent = [
        { type: "text", text: userMessageText }
    ];

    if (imageFile) {
        const imageBase64 = imageFile.buffer.toString('base64');
        const mimeType = imageFile.mimetype;
        newUserContent.push({
            type: "image_url",
            image_url: { "url": `data:${mimeType};base64,${imageBase64}` }
        });
    }
    
    // 3. Tạo tin nhắn mới (dạng object mà OpenAI cần)
    const userMessageObject = {
        role: "user",
        content: newUserContent
    };

    // 4. Kết hợp lịch sử cũ và tin nhắn mới
    let messages = [
        ...history,
        userMessageObject // Thêm object tin nhắn mới vào
    ];

    const completion = await openai.chat.completions.create({
  model: "gpt-4o", // <-- ĐỔI TRỞ LẠI GPT-4o
  messages: messages,
  max_tokens: 1024
});

    // Lấy object tin nhắn trả lời của bot
    const botReplyMessage = completion.choices[0].message; // { role: 'assistant', content: '...' }

    // 5. Gửi câu trả lời về
    res.json({ 
        reply: botReplyMessage.content, // Gửi text để hiển thị
        userMessageObject: userMessageObject, // Gửi object user để lưu history
        botMessageObject: botReplyMessage // Gửi object bot để lưu history
    });

  } catch (error) {
    console.error('Lỗi khi gọi OpenAI API:', error);
    res.status(500).json({ error: 'Đã xảy ra lỗi' });
  }
});

app.listen(port, () => {
  console.log(`Server đang chạy tại http://localhost:${port}`);
});