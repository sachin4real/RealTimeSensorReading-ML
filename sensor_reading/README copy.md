

First, the idea was to make the ESP32 read distance values from the HC-SR04 sensor and send those values to a Python backend every **2 minutes** over Wi-Fi. For that, the ESP32 was programmed in **Arduino IDE** using `WiFi.h` and `HTTPClient.h`. The code was set up to connect to your Wi-Fi, print the connection details in the **Serial Monitor**, read the sensor distance, create a JSON payload with `device_id`, `distance_cm`, and `timestamp`, and then send that data to your backend using an HTTP `POST` request.

On the backend side, we created a **FastAPI** server in Python. The backend exposes APIs such as a health check endpoint and reading endpoints. The main one is `POST /api/readings`, which receives sensor data from the ESP32. We also added `GET /api/readings` to return all stored readings and `GET /api/readings/latest` to return only the most recent reading. The data was stored in simple in-memory storage so the system stays easy to test and understand. We also discussed creating a `requirements.txt` file to manage Python dependencies like `fastapi`, `uvicorn`, and `pydantic`.

After that, you confirmed that the backend was working correctly through **Swagger UI**, which meant the Python API itself was fine. The main issue turned out to be on the ESP32 networking side. We identified that the ESP32 was not reaching the backend because of wrong network conditions and wrong target address assumptions. We then fixed the backend access URL by using your laptop’s local network IP address, which in your case was **`192.168.8.100:8000`**, and made sure that both the laptop and ESP32 were on the same Wi-Fi network. We also noted that the API URL in the ESP32 code must include the full `http://` prefix.

Then we improved the ESP32 code so that it clearly shows status messages in the Serial Monitor. When the board starts, it now prints messages such as connecting to Wi-Fi, successful Wi-Fi connection, ESP32 local IP address, current SSID, and signal strength. It also prints the sensor reading, the JSON payload being sent, the backend URL, the HTTP response code, and the backend response body. That makes debugging much easier because you can see whether the board is connected, whether it is reading the sensor, and whether the HTTP request succeeds.

Finally, we added a small **React frontend using Vite** to visualize the sensor data. This frontend calls the FastAPI backend and automatically refreshes every few seconds, so it behaves like a simple real-time dashboard. It shows the latest reading, the list of all readings, and a small connection/status section. To make this work properly in the browser, we also updated the FastAPI backend with **CORS middleware** so the frontend running on the Vite development server can access the API without browser blocking.

So overall, what we did was build a full beginner-friendly IoT pipeline:
**sensor → ESP32 → Wi-Fi → FastAPI backend → React dashboard**.

At this stage, your system is able to:

* read distance data from the HC-SR04 using ESP32
* send that data to a Python backend every 2 minutes
* expose the data through REST APIs
* display the latest and past readings in a React frontend with auto-refresh

The only thing left is to fully confirm the ESP32 is posting successfully with your final code and then you can extend the project further with database storage, charts, alerts, or a nicer dashboard.
