import React, { useRef, useState } from "react";
import "./App.css"; // We'll create this for beautiful styles

function App() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [stream, setStream] = useState(null);
  const [imageData, setImageData] = useState(null);
  const [upiId, setUpiId] = useState("");
  const [step, setStep] = useState("home");

  // NEW: mode (register / pay)
  const [mode, setMode] = useState("register");

  // =========================
  // OPEN CAMERA
  // =========================
  const openCamera = async (type) => {
    setMode(type);
    setStep("camera");

    setTimeout(async () => {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play();
        setStream(mediaStream);
      }
    }, 300);
  };

  // =========================
  // CAPTURE PHOTO
  // =========================
  const takePhoto = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;

    const context = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageBase64 = canvas.toDataURL("image/jpeg");
    setImageData(imageBase64);

    // stop camera
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }

    // route based on mode
    if (mode === "register") {
      setStep("form");
    } else {
      handlePay(imageBase64);
    }
  };

  // =========================
  // REGISTER MERCHANT
  // =========================
  const handleSave = async () => {
    if (!imageData || !upiId) {
      alert("Missing data");
      return;
    }

    const payload = {
      image: imageData,
      upi_id: upiId,
    };

    const res = await fetch("https://former-equilibrium-announcements-fully.trycloudflare.com/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    console.log(data);

    alert("Merchant Registered!");
    setStep("home");
    setImageData(null);
    setUpiId("");
  };

  // =========================
  // PAY MERCHANT
  // =========================
  const handlePay = async (imageBase64) => {
    try {
      const res = await fetch("https://former-equilibrium-announcements-fully.trycloudflare.com/match", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: imageBase64,
        }),
      });

      const data = await res.json();
      console.log("MATCH RESULT:", data);

      if (data.status !== "success") {
        alert("Merchant not found");
        return;
      }

      const upi = data.merchant.upi_id;

      alert("Merchant Found: " + upi);

      // =========================
      // UPI PAYMENT REDIRECT
      // =========================
      const amount = prompt("Enter amount to pay:");

      if (!amount) return;

      const upiLink = `upi://pay?pa=${upi}&pn=Merchant&am=${amount}&cu=INR`;

      window.location.href = upiLink;

    } catch (err) {
      console.error(err);
      alert("Payment error");
    }
  };

  return (
    <div className="app">
      <div className="container">
        {/* Header */}
        <div className="header">
          <h1 className="logo">FacePe</h1>
          <p className="tagline">Face Recognition Payment System</p>
        </div>

        {/* HOME */}
        {step === "home" && (
          <div className="home-container">
            <div className="cards">
              <div className="card register-card">
                <div className="card-icon">📝</div>
                <h2>Register Merchant</h2>
                <p>Register new merchants with face recognition</p>
                <button className="btn btn-primary" onClick={() => openCamera("register")}>
                  Register Now
                </button>
              </div>

              <div className="card pay-card">
                <div className="card-icon">💳</div>
                <h2>Pay Merchant</h2>
                <p>Pay using face recognition technology</p>
                <button className="btn btn-secondary" onClick={() => openCamera("pay")}>
                  Pay Now
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CAMERA */}
        {step === "camera" && (
          <div className="camera-container">
            <div className="camera-box">
              <video ref={videoRef} className="video-feed" />
              <button className="btn btn-capture" onClick={takePhoto}>
                📸 Capture Photo
              </button>
            </div>
          </div>
        )}

        {/* FORM (REGISTER ONLY) */}
        {step === "form" && (
          <div className="form-container">
            <div className="form-box">
              <h2>Register Merchant</h2>
              
              {imageData && (
                <div className="image-preview">
                  <img src={imageData} alt="Captured" />
                </div>
              )}

              <div className="form-group">
                <label>UPI ID</label>
                <input
                  type="text"
                  placeholder="Enter UPI ID (e.g., merchant@paytm)"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-actions">
                <button className="btn btn-primary" onClick={handleSave}>
                  💾 Save Merchant
                </button>
                <button className="btn btn-secondary" onClick={() => setStep("home")}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        <canvas ref={canvasRef} style={{ display: "none" }} />
        
        {/* Footer */}
        <div className="footer">
          <h6>Made by Pranav Verma</h6>
        </div>
      </div>
    </div>
  );
}

export default App;