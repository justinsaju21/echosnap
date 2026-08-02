# ECHOSnap Photobooth 📸

ECHOSnap is a modern, web-based photobooth application built with Next.js and designed to interface seamlessly with an ESP32-CAM microcontroller. 

It allows you to build a physical, real-life photobooth where users can pose, take a series of photos, apply filters, and email the final photobooth strip directly to themselves.

## Features
- **Live Camera Streaming**: Ultra-low latency video streaming from an ESP32-CAM over WebSockets.
- **Customizable Layouts**: Choose from classic 1x4, 2x2, 1x3, or 3x3 photobooth strips.
- **Filters & Effects**: Real-time CSS filters applied to the live feed and saved photos.
- **Email Integration**: Sends the final high-quality photostrip directly to the user's inbox using NodeMailer.
- **Hardware Agnostic**: While optimized for ESP32-CAM, the WebSocket architecture allows you to plug in almost any camera that can send JPEG frames over a WebSocket.

---

## 🏗️ Architecture

ECHOSnap uses a dual-server architecture to prevent browser and Node.js memory leaks when handling raw video streams:

1. **Next.js Frontend (Port 3000)**: The UI where users interact, view the stream, and edit photos.
2. **WebSocket Server (Port 8080)**: A dedicated lightweight Node.js server (`server.js`) that acts as a bridge. It receives raw JPEG binaries from the ESP32-CAM and broadcasts them to the Next.js frontend.
3. **ESP32-CAM (Hardware)**: Captures frames (using software or hardware JPEG encoding) and pushes them to the WebSocket Server over Wi-Fi.

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) installed on your computer/server.
- An ESP32-CAM module and an FTDI programmer.
- A Wi-Fi network that both your computer and the ESP32-CAM can connect to.

### 1. Set up the Software

1. Clone this repository and navigate to the `echosnap` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure your Environment Variables. Create a `.env.local` file in the root directory:
   ```env
   GMAIL_USER=your_gmail@gmail.com
   GMAIL_APP_PASSWORD=your_16_char_google_app_password
   ```
   *(Note: You must generate an App Password in your Google Account Security settings, your standard login password will not work).*

4. Start both the Next.js app and the WebSocket server simultaneously:
   ```bash
   npm run dev:all
   ```

### 2. Set up the ESP32-CAM (Hardware)

The C++ code for the ESP32-CAM is located in `Photobooth/echosnap-esp/esp32_websocket_cam/`.

1. Open the `.ino` file in the Arduino IDE.
2. Update the Wi-Fi credentials to match your local network:
   ```cpp
   const char* ssid = "YOUR_WIFI_NAME";
   const char* password = "YOUR_WIFI_PASSWORD";
   ```
3. **CRITICAL:** Update the `ws_host` variable to match the exact IPv4 address of the computer running ECHOSnap. 
   *(On Windows, run `ipconfig` in the terminal to find your IPv4 address).*
   ```cpp
   const char* ws_host = "192.168.X.X"; // Change this!
   const uint16_t ws_port = 8080;
   ```
4. Put your ESP32-CAM into flash mode (connect GPIO 0 to GND) and click **Upload** in the Arduino IDE.
5. Once uploaded, remove the GND wire and press the Reset button on the ESP32. It will connect to your Wi-Fi and immediately begin streaming to the Photobooth!

---

## 📸 Connecting Different Cameras

The ECHOSnap WebSocket server (`server.js`) simply expects binary JPEG frames to arrive on port `8080`. This makes the system incredibly modular.

If you don't want to use an ESP32-CAM, you can use **any** camera (Raspberry Pi Camera, a DSLR connected via Python, etc.) by writing a simple script that captures a frame and sends it over a WebSocket:

**Example Python Script for a Webcam:**
```python
import cv2
import websocket
import time

ws = websocket.WebSocket()
ws.connect("ws://localhost:8080")
cap = cv2.VideoCapture(0)

while True:
    ret, frame = cap.read()
    if ret:
        # Encode frame to JPEG
        _, buffer = cv2.imencode('.jpg', frame, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
        # Send binary data over WebSocket
        ws.send_binary(buffer.tobytes())
    time.sleep(0.05) # ~20 fps
```

## 🛠 Troubleshooting

**The video stream is lagging or crashing the ESP32 (cam_hal: EV-EOF-OVF):**
- Ensure you have **PSRAM enabled** in your Arduino IDE settings (`Tools -> PSRAM -> Enabled`).
- Lower the resolution in the `.ino` code (e.g., `config.frame_size = FRAMESIZE_QVGA;`).

**The ESP32 log says `[WSc] Disconnected!`:**
- Double-check that `ws_host` in the Arduino code perfectly matches the IP address of the machine running ECHOSnap.
- Ensure your computer's firewall is not blocking incoming connections on port `8080`.

**The ESP32 fails to upload code (Invalid head of packet):**
- Lower the Upload Speed in the Arduino IDE to `115200`.
- Ensure GPIO 0 is grounded before powering on the board.

## License
MIT
