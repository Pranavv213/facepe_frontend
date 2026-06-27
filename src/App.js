import React, { useRef, useState } from "react";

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
    <div style={{ textAlign: "center", padding: "20px" }}>
      <h1>Face Payment System</h1>

      {/* HOME */}
      {step === "home" && (
        <div>
          <button onClick={() => openCamera("register")}>
            Register Merchant
          </button>

          <button
            style={{ marginLeft: "10px" }}
            onClick={() => openCamera("pay")}
          >
            Pay Merchant
          </button>
        </div>
      )}

      {/* CAMERA */}
      {step === "camera" && (
        <div>
          <video ref={videoRef} style={{ width: "400px" }} />
          <br />
          <button onClick={takePhoto}>Capture</button>
        </div>
      )}

      {/* FORM (REGISTER ONLY) */}
      {step === "form" && (
        <div>
          <h3>Register Merchant</h3>

          {imageData && (
            <img src={imageData} style={{ width: "300px" }} />
          )}

          <br /><br />

          <input
            placeholder="Enter UPI ID"
            value={upiId}
            onChange={(e) => setUpiId(e.target.value)}
          />

          <br /><br />

          <button onClick={handleSave}>Save</button>
        </div>
      )}

      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
}

export default App;