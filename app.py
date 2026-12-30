from flask import Flask, jsonify, render_template

app = Flask(__name__)

PROFILE = {
    "name": "Nameet Bhattacharjee",
    "short_name": "Nameet",
    "initials": "NB",
    "role": "M.Tech ECE · Communication & Signal Processing · NIT Silchar",
    "location": "Silchar, Assam / Bengaluru, India",
    "bio": (
        "Building at the intersection of 5G/6G Wireless Communications, "
        "Signal Processing, Embedded Systems, and Applied AI."
    ),
    "email": "your.email@example.com",
    "github": "https://github.com/yourusername",
    "linkedin": "https://linkedin.com/in/yourusername",
}

PROJECTS = [
    {
        "id": "ash-marl",
        "folder": "Research",
        "title": "ASH-MARL Open RAN Slicing",
        "tag": "5G/6G · RL",
        "summary": (
            "Adaptive slicing using Hierarchical Multi-Agent Reinforcement "
            "Learning for Open RAN maritime networks with tethered UAV support."
        ),
        "stack": ["Python", "PyTorch", "O-RAN", "MARL"],
        "link": "",
    },
    {
        "id": "vision-aid",
        "folder": "Embedded",
        "title": "Vision Aid Plus",
        "tag": "Edge AI · CV",
        "summary": (
            "AI-powered assistive wearable smart glasses on Raspberry Pi 4 "
            "integrating YOLOv5, Tesseract OCR, TF-Luna LIDAR, and speech output."
        ),
        "stack": ["Raspberry Pi 4", "YOLOv5", "OpenCV", "Python"],
        "link": "",
    },
    {
        "id": "fpga-water",
        "folder": "Hardware",
        "title": "FPGA IoT Water Pump Monitor",
        "tag": "FPGA · IoT",
        "summary": (
            "Automated monitoring system improving water regulation efficiency "
            "by 30% under inconsistent supply schedules."
        ),
        "stack": ["FPGA", "IoT", "Embedded C"],
        "link": "",
    },
]

SKILLS = {
    "Core": ["Signal Processing", "Video/Image Processing", "Open RAN", "5G/6G Wireless"],
    "Languages & ML": ["Python", "C/C++", "PyTorch", "OpenCV", "NumPy", "SciPy"],
    "Hardware": ["Raspberry Pi 4", "ESP Wi-Fi", "TF-Luna LIDAR", "UART/I2C", "GPIO"],
    "Web & Tools": ["Flask", "SQLAlchemy", "Git", "LaTeX", "MATLAB/Octave"],
}


@app.route("/")
def home():
    return render_template("index.html", profile=PROFILE)


@app.route("/api/portfolio")
def api_portfolio():
    return jsonify({"profile": PROFILE, "projects": PROJECTS, "skills": SKILLS})


if __name__ == "__main__":
    app.run(debug=True)