import { useState, useEffect } from "react";
import { auth, provider } from "./firebase";
import { signInWithPopup } from "firebase/auth";
import { db } from "./firebase";
import { collection, addDoc, getDocs } from "firebase/firestore";
import About from "./About";
import Contact from "./Contact";

const FREE_LIMIT = 50;
// Date this lari first goes live — edit this before you launch if needed (YYYY-MM-DD).
const LAUNCH_DATE = "2026-06-22";
const MAX_DISTANCE_KM = 5;

export default function IdliVadaHub() {
  const [view, setView] = useState("order"); // 'order' | 'ownerLogin' | 'owner'
  const [page, setPage] = useState("home"); // 'home' | 'about' | 'contact'
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    distanceKm: "",
    idli: 2,
    vada: 2,
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("owner") === "1") {
        setView("ownerLogin");
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("idliVadaHub_myOrder");
      if (saved) {
        setConfirmation(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  // Fetch orders once on page load — needed by EVERY visitor (not just the owner)
  // so order numbers and the first-50-free count are correct for customers too.
  useEffect(() => {
    (async () => {
      try {
        const snapshot = await getDocs(collection(db, "orders"));
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setOrders(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const today = new Date();
  const isLaunchDay =
    today.toDateString() === new Date(LAUNCH_DATE).toDateString();
  const isSunday = today.getDay() === 0;
  const canOrderToday = isLaunchDay || isSunday;
  const launchDayOrders = orders.filter(
    (o) =>
      new Date(o.timestamp).toDateString() ===
      new Date(LAUNCH_DATE).toDateString(),
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !form.name.trim() ||
      !form.phone.trim() ||
      !form.address.trim() ||
      !form.distanceKm
    ) {
      setFormError(
        "Naam, phone, address aur distance bharo — delivery ke liye zaroori hai.",
      );
      return;
    }
    if (Number(form.distanceKm) > MAX_DISTANCE_KM) {
      setFormError(
        `Sorry, hum sirf ${MAX_DISTANCE_KM} km ke andar hi delivery karte hai abhi.`,
      );
      return;
    }
    const alreadyOrdered = orders.some(
      (o) => o.phone.trim() === form.phone.trim(),
    );
    if (alreadyOrdered) {
      setFormError("Is phone number se pehle hi ek order place ho chuka hai.");
      return;
    }
    setFormError("");
    setSubmitting(true);
    setLoadError(false);
    const orderNum = orders.length + 1;
    const freePlate = isLaunchDay && launchDayOrders.length + 1 <= FREE_LIMIT;
    const newOrder = {
      id: Date.now() + "-" + Math.random().toString(36).slice(2, 7),
      orderNum,
      freePlate,
      timestamp: new Date().toISOString(),
      ...form,
    };

    try {
      await addDoc(collection(db, "orders"), newOrder);

      setOrders([...orders, newOrder]);
      setConfirmation({ orderNum, freePlate });
      try {
        localStorage.setItem(
          "idliVadaHub_myOrder",
          JSON.stringify({ orderNum, freePlate }),
        );
      } catch {
        // ignore
      }

      setForm({
        name: "",
        phone: "",
        address: "",
        distanceKm: "",
        idli: 2,
        vada: 2,
      });
    } catch (err) {
      console.error(err);
      setLoadError(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOwnerLogin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);

      if (result.user.email === "varmaronak101@gmail.com") {
        setView("owner");
      } else {
        alert("Access Denied");
      }
    } catch (err) {
      console.error(err);
      alert("Login failed");
    }
  };

  const freeCount = orders.filter((o) => o.freePlate).length;

  return (
    <div
      className="page-bg"
      style={{
        minHeight: "100vh",
        background: "#1F3A2E",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <div
        className="navbar"
        style={{
          background: "#15281F",
          padding: "16px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <h2
          style={{
            color: "#FBF3E1",
            margin: 0,
            fontSize: "22px",
            fontWeight: "700",
            cursor: "pointer",
          }}
          onClick={() => {
            setView("order");
            setPage("home");
          }}
        >
          🍛 Idli Vada Hub
        </h2>

        <div className="nav-links" style={{ display: "flex", gap: "20px" }}>
          <button
            className="owner-link"
            onClick={() => {
              setView("order");
              setPage("home");
            }}
          >
            Home
          </button>

          <button
            className="owner-link"
            onClick={() => {
              setView("order");
              setPage("contact");
            }}
          >
            Contact
          </button>

          <button
            className="owner-link"
            onClick={() => {
              setView("order");
              setPage("about");
            }}
          >
            About
          </button>
        </div>
      </div>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..900;1,9..144,300..900&family=DM+Sans:wght@400;500;700&family=JetBrains+Mono:wght@400;600&display=swap');

        .display-font { font-family: 'Fraunces', serif; }
        .mono-font { font-family: 'JetBrains Mono', monospace; }

        .steam-wrap { position: relative; height: 56px; display: flex; justify-content: center; gap: 10px; margin-bottom: -6px; }
        .steam { width: 6px; height: 36px; border-radius: 50%; background: rgba(251,243,225,0.55); filter: blur(3px); animation: rise 3.2s ease-in-out infinite; }
        .steam:nth-child(2) { animation-delay: 0.6s; height: 30px; }
        .steam:nth-child(3) { animation-delay: 1.2s; height: 40px; }
        .steam:nth-child(4) { animation-delay: 1.8s; height: 28px; }
        @keyframes rise {
          0% { transform: translateY(20px) scaleY(0.6); opacity: 0; }
          25% { opacity: 0.8; }
          70% { opacity: 0.4; }
          100% { transform: translateY(-30px) scaleY(1.3); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .steam { animation: none; opacity: 0.3; }
        }

        .grain-card { background: #FBF3E1; border: 1px solid rgba(42,36,32,0.12); }
        .input-field {
          width: 100%; background: #fff; border: 1.5px solid #d8c9a3; border-radius: 6px;
          padding: 12px 13px; font-family: 'DM Sans', sans-serif; font-size: 16px; color: #2A2420;
          outline: none; transition: border-color 0.15s ease;
        }
        .input-field:focus { border-color: #C1502E; }
        .qty-btn {
          width: 36px;
          height: 36px;
          border-radius: 6px;
          border: 1px solid #d8c9a3;
          background-color: #ffffff;
          color: #2A2420;
          font-size: 20px;
          font-weight: bold;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .qty-btn:focus-visible, .submit-btn:focus-visible, .owner-link:focus-visible { outline: 2px solid #E8A33D; outline-offset: 2px; }
        .submit-btn {
          width: 100%; background: #C1502E; color: #FBF3E1; border: none; border-radius: 7px;
          padding: 13px; font-family: 'DM Sans', sans-serif; font-weight: 700; font-size: 15.5px;
          cursor: pointer; transition: background 0.15s ease;
        }
        .submit-btn:hover:not(:disabled) { background: #A8431F; }
        .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .owner-link { color: rgba(251,243,225,0.55); font-size: 12.5px; background: none; border: none; cursor: pointer; text-decoration: underline; font-family: 'DM Sans', sans-serif; }
        .photo-slot {
          border: 2px dashed rgba(251,243,225,0.35); border-radius: 10px; min-height: 120px;
          display: flex; align-items: center; justify-content: center; color: rgba(251,243,225,0.5);
          font-size: 13.5px; letter-spacing: 0.02em;
        }
        .badge { background: #E8A33D; color: #2A2420; font-weight: 700; font-size: 12px; padding: 3px 9px; border-radius: 20px; display: inline-block; }

        .page-bg {
          background-image: radial-gradient(circle at 1px 1px, rgba(251,243,225,0.07) 1.5px, transparent 0);
          background-size: 26px 26px;
        }
        .page-shell { max-width: 480px; margin: 0 auto; padding: 44px 16px 60px; }
        @media (min-width: 700px) {
          .page-shell { max-width: 620px; padding: 64px 32px 90px; }
        }
        .navbar { flex-wrap: wrap; row-gap: 10px; }
        .nav-links { display: flex; gap: 20px; flex-wrap: wrap; }
        @media (max-width: 480px) {
          .navbar { padding: 14px 16px !important; }
          .navbar h2 { font-size: 18px !important; }
          .nav-links { gap: 14px; }
          .nav-links .owner-link { font-size: 11.5px; }
        }
      `}</style>

      {view === "order" ? (
        <div className="page-shell">
          {page === "home" && (
            <>
          {/* Hero */}
          <div className="steam-wrap">
            <div className="steam" />
            <div className="steam" />
            <div className="steam" />
            <div className="steam" />
          </div>
          <h1
            className="display-font"
            style={{
              color: "#FBF3E1",
              textAlign: "center",
              fontSize: 42,
              fontWeight: 700,
              letterSpacing: "-0.01em",
              margin: 0,
              lineHeight: 1.05,
            }}
          >
            Idli Vada Hub
          </h1>
          <p
            className="mono-font"
            style={{
              color: "#E8A33D",
              textAlign: "center",
              fontSize: 13,
              letterSpacing: "0.08em",
              marginTop: 14,
              textTransform: "uppercase",
            }}
          >
            Only Sunday &nbsp;·&nbsp; Home Delivery &nbsp;·&nbsp; Within 5 km
          </p>
          <p
            style={{
              color: "rgba(251,243,225,0.75)",
              textAlign: "center",
              fontSize: 15,
              marginTop: 16,
              lineHeight: 1.5,
            }}
          >
            Fresh idli, crispy vada, sambar &amp; chutney — made to order,
            delivered hot to your door every Sunday morning.
          </p>

          {/* Menu section */}
          <div
            id="menu-section"
            className="grain-card"
            style={{ borderRadius: 14, padding: 24, marginTop: 24 }}
          >
            <h2 className="display-font" style={{ color: "#2A2420", marginBottom: 16 }}>
              Our Menu
            </h2>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <span>🥟 Idli Plate</span>
              <strong>₹30</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <span>🍩 Vada Plate</span>
              <strong>₹30</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>🍛 Combo (Idli + Vada)</span>
              <strong>₹50</strong>
            </div>
          </div>

          {/* Photo placeholder */}
          {/* <div className="photo-slot" style={{ marginTop: 28 }}>
            Photos coming soon
          </div> */}

          {/* Offer banner - only on launch day */}
          {isLaunchDay && (
            <div style={{ marginTop: 24, textAlign: "center" }}>
              <span className="badge">
                Aaj first {FREE_LIMIT} registrations ko 1 plate FREE
              </span>
              {!loading && (
                <p
                  className="mono-font"
                  style={{ color: "rgba(251,243,225,0.6)", fontSize: 12, marginTop: 8 }}
                >
                  {Math.max(FREE_LIMIT - launchDayOrders.length, 0)} free plates left
                </p>
              )}
            </div>
          )}

          {/* Order form */}
          <div className="grain-card" style={{ borderRadius: 14, padding: 26, marginTop: 26 }}>
            <h2
              className="display-font"
              style={{ fontSize: 22, fontWeight: 600, color: "#2A2420", margin: "0 0 4px" }}
            >
              Book your Sunday plate
            </h2>
            <p style={{ color: "#5c5347", fontSize: 13.5, margin: "0 0 18px" }}>
              We'll call to confirm before delivery.
            </p>

            {!canOrderToday ? (
              <div style={{ textAlign: "center", padding: "18px 6px" }}>
                <p style={{ color: "#5c5347", fontSize: 15, margin: 0 }}>
                  Abhi order book nahi ho rahe. Hum sirf <strong>Sunday</strong> ko order
                  lete hai — Sunday ko wapas aana!
                </p>
              </div>
            ) : confirmation ? (
              <div style={{ textAlign: "center", padding: "18px 6px" }}>
                <p
                  className="display-font"
                  style={{ fontSize: 19, color: "#2A2420", fontWeight: 600, margin: "0 0 8px" }}
                >
                  Order placed! Your order number is #{confirmation.orderNum}
                </p>
                {confirmation.freePlate ? (
                  <p style={{ color: "#C1502E", fontWeight: 700, fontSize: 15 }}>
                    🎉 You are in the first {FREE_LIMIT} customers — 1 plate idli vada
                    FREE for you today!
                  </p>
                ) : isLaunchDay ? (
                  <p style={{ color: "#5c5347", fontSize: 14.5 }}>
                    Order confirm ho gaya. Free plates aaj khatam ho gaye, lekin tera
                    order aa rahega.
                  </p>
                ) : (
                  <p style={{ color: "#5c5347", fontSize: 14.5 }}>
                    Order confirm ho gaya. Delivery is Sunday.
                  </p>
                )}
                <a
                  href={`https://wa.me/919824926788?text=${encodeURIComponent(
                    `New order #${confirmation.orderNum} placed on Idli Vada Hub.`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="owner-link"
                  style={{ display: "inline-block", marginTop: 14 }}
                >
                  Notify owner on WhatsApp
                </a>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <label style={{ fontSize: 12.5, color: "#5c5347", fontWeight: 600 }}>
                    Your name
                  </label>
                  <input
                    className="input-field"
                    style={{ marginTop: 5 }}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Rahul Sharma"
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12.5, color: "#5c5347", fontWeight: 600 }}>
                    Phone number
                  </label>
                  <input
                    className="input-field"
                    style={{ marginTop: 5 }}
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="10-digit mobile number"
                    inputMode="tel"
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12.5, color: "#5c5347", fontWeight: 600 }}>
                    Delivery address
                  </label>
                  <input
                    className="input-field"
                    style={{ marginTop: 5 }}
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="House/flat, street, landmark"
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12.5, color: "#5c5347", fontWeight: 600 }}>
                    Hamari lari se aapke ghar ki distance (km mein)
                  </label>
                  <input
                    className="input-field"
                    style={{ marginTop: 5 }}
                    type="number"
                    min="0"
                    step="0.1"
                    value={form.distanceKm}
                    onChange={(e) => setForm({ ...form, distanceKm: e.target.value })}
                    placeholder="e.g. 3"
                  />
                </div>
                <div style={{ display: "flex", gap: 14 }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: 12.5, color: "#5c5347", fontWeight: 600 }}>
                      Idli plates
                    </label>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 5 }}>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => setForm({ ...form, idli: Math.max(0, form.idli - 1) })}
                      >
                        −
                      </button>
                      <span style={{ minWidth: 18, textAlign: "center" }}>{form.idli}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => setForm({ ...form, idli: form.idli + 1 })}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: 12.5, color: "#5c5347", fontWeight: 600 }}>
                      Vada plates
                    </label>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 5 }}>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => setForm({ ...form, vada: Math.max(0, form.vada - 1) })}
                      >
                        −
                      </button>
                      <span style={{ minWidth: 18, textAlign: "center" }}>{form.vada}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => setForm({ ...form, vada: form.vada + 1 })}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {formError && (
                  <p style={{ color: "#C1502E", fontSize: 13, margin: 0 }}>{formError}</p>
                )}
                {loadError && (
                  <p style={{ color: "#C1502E", fontSize: 13, margin: 0 }}>
                    Order save nahi hua, network issue ho sakta hai. Dobara try karo.
                  </p>
                )}

                <button className="submit-btn" type="submit" disabled={submitting || loading}>
                  {submitting ? "Placing order..." : "Place order"}
                </button>
              </form>
            )}
          </div>
            </>
          )}

          {page === "about" && <About />}
          {page === "contact" && <Contact />}
        </div>
      ) : view === "ownerLogin" ? (
        <div className="page-shell" style={{ maxWidth: 380, padding: "60px 20px" }}>
          <button className="owner-link" onClick={() => setView("order")} style={{ marginBottom: 20 }}>
            ← Back
          </button>
          <div className="grain-card" style={{ borderRadius: 14, padding: 26 }}>
            <h2
              className="display-font"
              style={{ fontSize: 20, fontWeight: 600, color: "#2A2420", margin: "0 0 14px" }}
            >
              Owner Login
            </h2>

            <button className="submit-btn" onClick={handleOwnerLogin}>
              Login with Google
            </button>
          </div>
        </div>
      ) : (
        <OwnerPanel orders={orders} loading={loading} freeCount={freeCount} onBack={() => setView("order")} />
      )}
    </div>
  );
}

function OwnerPanel({ orders, loading, freeCount, onBack }) {
  const sorted = [...orders].sort((a, b) => b.orderNum - a.orderNum);
  return (
    <div className="page-shell" style={{ maxWidth: 720 }}>
      <button className="owner-link" onClick={onBack} style={{ marginBottom: 20 }}>
        ← Back to order page
      </button>
      <h1 className="display-font" style={{ color: "#FBF3E1", fontSize: 28, fontWeight: 700, margin: "0 0 4px" }}>
        Orders
      </h1>
      <p className="mono-font" style={{ color: "rgba(251,243,225,0.6)", fontSize: 13, marginBottom: 22 }}>
        {orders.length} total &nbsp;·&nbsp; {freeCount} free-plate orders
      </p>

      {loading ? (
        <p style={{ color: "rgba(251,243,225,0.7)" }}>Loading...</p>
      ) : sorted.length === 0 ? (
        <div className="grain-card" style={{ borderRadius: 12, padding: 26, textAlign: "center" }}>
          <p style={{ color: "#5c5347", margin: 0 }}>
            No orders yet. Once customers register, they'll show up here.
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {sorted.map((o) => (
            <div key={o.id} className="grain-card" style={{ borderRadius: 10, padding: "14px 18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span className="mono-font" style={{ fontSize: 12, color: "#5c5347" }}>
                  #{o.orderNum}
                </span>
                {o.freePlate && (
                  <span className="badge" style={{ fontSize: 10.5, padding: "2px 8px" }}>
                    FREE PLATE
                  </span>
                )}
              </div>
              <p style={{ fontWeight: 700, color: "#2A2420", margin: "4px 0 2px", fontSize: 15.5 }}>
                {o.name}
              </p>
              <p style={{ color: "#5c5347", fontSize: 13.5, margin: "0 0 2px" }}>{o.phone}</p>
              <p style={{ color: "#5c5347", fontSize: 13.5, margin: "0 0 4px" }}>{o.address}</p>
              <p className="mono-font" style={{ color: "#8a7a5c", fontSize: 12.5, margin: 0 }}>
                {o.idli} idli &nbsp;·&nbsp; {o.vada} vada &nbsp;·&nbsp; {o.distanceKm} km
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}