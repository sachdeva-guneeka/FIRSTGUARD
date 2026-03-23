import requests
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
# Enable CORS so your local HTML file can talk to this Python server
CORS(app)

# --- Configuration ---
# Updated to the new Hugging Face Router URL as per your F12 console error
API_URL = "https://router.huggingface.co/hf-inference/models/Hello-SimpleAI/chatgpt-detector-roberta"
API_TOKEN = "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" # Replace with your actual HF token

headers = {"Authorization": f"Bearer {API_TOKEN}"}

@app.route('/detect/', methods=['POST', 'OPTIONS'])
def detect():
    # Handle the browser "Pre-flight" check
    if request.method == 'OPTIONS':
        return '', 200

    # 1. Get data from Frontend
    data = request.get_json()
    if not data or "text" not in data:
        return jsonify({"error": "No text provided"}), 400

    text_to_check = data.get("text", "")

    # 2. Call the AI Model (Hugging Face Router)
    try:
        print(f"Analyzing text: {text_to_check[:50]}...")
        
        # We send the text to the new Router URL
        response = requests.post(API_URL, headers=headers, json={"inputs": text_to_check}, timeout=15)
        
        # Debugging: Print exactly what Hugging Face sends back to your terminal
        result_data = response.json()
        print("Hugging Face Response:", result_data)

        # Handle "Model Loading" state (503 error)
        if response.status_code == 503:
            return jsonify({"error": "Model is waking up. Please wait 20 seconds and try again."}), 503
        
        # Handle API Errors (like the one you saw in F12)
        if "error" in result_data:
            return jsonify({"error": result_data["error"]}), 400

        # 3. Return the clean JSON back to your script.js
        return jsonify(result_data)

    except Exception as e:
        print(f"Server Error: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("--- FIRSTGUARD BACKEND ACTIVE ---")
    print(f"Endpoint: http://127.0.0.1:5001/detect/")
    app.run(debug=True, port=5001)