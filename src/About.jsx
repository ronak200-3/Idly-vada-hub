export default function About() {
  return (
    <div
      style={{
        marginTop: 40,
        background: "#15281F",
        borderRadius: 14,
        padding: 24,
        color: "#FBF3E1",
      }}
    >
      <h2
        className="display-font"
        style={{
          margin: "0 0 12px",
          fontSize: 24,
          textAlign: "center",
        }}
      >
        About Us
      </h2>

      <p
        style={{
          lineHeight: 1.8,
          color: "rgba(251,243,225,0.85)",
        }}
      >
        Idli Vada Hub is a home-style South Indian food service based in
        Ahmedabad. Every Day we prepare fresh Idli, Vada, Sambar and
        Chutney and deliver them hot to your doorstep.
      </p>
      <p>Only sunday </p>

      <p
        style={{
          lineHeight: 1.8,
          color: "rgba(251,243,225,0.85)",
        }}
      >
        Our goal is to provide hygienic, affordable and delicious breakfast
        options with quick home delivery within 5 km.
      </p>

      <p
        style={{
          lineHeight: 1.8,
          color: "rgba(251,243,225,0.85)",
          marginTop: 12,
          fontWeight: 600,
        }}
      >
        🎉 If you are among the first 50 registered users, we will contact
        you directly. You can then visit our stall between 10 AM and 12 PM
        to collect your free Idli Vada.
      </p>
    </div>
  );
}