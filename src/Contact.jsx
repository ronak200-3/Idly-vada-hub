export default function Contact() {
  return (
    <div
      id="contact-section"
      style={{
        marginTop: 40,
        background: "#15281F",
        borderRadius: 14,
        padding: 24,
        color: "#FBF3E1",
        textAlign: "center",
      }}
    >
      <h2 className="display-font" style={{ margin: "0 0 12px", fontSize: 24 }}>
        Contact Us
      </h2>
      <p style={{ margin: "8px 0" }}>📞 Phone: 9824926788</p>
      <p style={{ margin: "8px 0" }}>📍 Ahmedabad, Gujarat</p>
      <p style={{ margin: "8px 0" }}>⏰ Sunday Morning Delivery</p>
      <a
        href="https://wa.me/919824926788"
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: "inline-block",
          marginTop: 12,
          background: "#25D366",
          color: "#fff",
          padding: "10px 18px",
          borderRadius: 8,
          textDecoration: "none",
          fontWeight: "bold",
        }}
      >
        WhatsApp Us
      </a>
    </div>
  );
}