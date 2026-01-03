import React, { useState, useEffect } from 'react';
import { db } from './firebase'; 
import { collection, query, where, getDocs, addDoc } from "firebase/firestore";
import { Droplet, MapPin, Phone, User, PlusCircle, MessageSquare, Search, Calendar, Heart, ArrowRight, ArrowLeft } from 'lucide-react';

// --- CSS FOR ALL ANIMATIONS (Glow, Float, and Background) ---
const injectStyles = () => {
  const styleTag = document.createElement("style");
  styleTag.innerHTML = `
    @keyframes float {
      0% { transform: translateY(0px); }
      50% { transform: translateY(-10px); }
      100% { transform: translateY(0px); }
    }
    @keyframes gradientBG {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }
    @keyframes pulseGlow {
      0% { box-shadow: 0 0 15px 5px rgba(255, 255, 255, 0.5); }
      50% { box-shadow: 0 0 30px 10px rgba(255, 255, 255, 0.8); }
      100% { box-shadow: 0 0 15px 5px rgba(255, 255, 255, 0.5); }
    }
    .animate-float {
      animation: float 3s ease-in-out infinite;
    }
    .animated-background {
      background: linear-gradient(-45deg, #e11d48, #fb923c, #f43f5e, #fdba74);
      background-size: 400% 400%;
      animation: gradientBG 15s ease infinite;
    }
    .glowing-border-box {
      border: 5px solid #ffffff; /* Thick White Border as seen in your image */
      border-radius: 24px;
      padding: 35px;
      margin-top: 40px;
      background: rgba(255, 255, 255, 0.15);
      backdrop-filter: blur(10px);
      text-align: center;
      animation: pulseGlow 2s infinite ease-in-out;
    }
  `;
  document.head.appendChild(styleTag);
};

function App() {
  const [page, setPage] = useState("find");
  const [searchBlood, setSearchBlood] = useState("");
  const [searchDistrict, setSearchDistrict] = useState("");
  const [donors, setDonors] = useState([]);
  const [searching, setSearching] = useState(false);

  // Registration States
  const [newName, setNewName] = useState("");
  const [newBlood, setNewBlood] = useState("");
  const [newDistrict, setNewDistrict] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newAge, setNewAge] = useState(""); 
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    injectStyles();
  }, []);

  // WhatsApp Logic Restored
  const handleNotify = (phone, name, bloodGroup) => {
    const message = `Urgent: Hello ${name}, we found your contact on Blood Link. We are looking for ${bloodGroup} blood. Are you available to help?`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!newName || !newBlood || !newDistrict || !newPhone || !newAge) {
      alert("Please fill all fields!"); return;
    }
    setRegistering(true);
    try {
      await addDoc(collection(db, "donors"), {
        name: newName, bloodGroup: newBlood, district: newDistrict.toLowerCase().trim(), phone: newPhone, age: newAge
      });
      alert("Registration Successful! ✨");
      setPage("find");
    } catch (error) { alert("Error: " + error.message); }
    setRegistering(false);
  };

  const handleSearch = async () => {
    if (!searchBlood || !searchDistrict) {
      alert("Select blood group and city!"); return;
    }
    setSearching(true);
    try {
      const q = query(collection(db, "donors"), where("bloodGroup", "==", searchBlood), where("district", "==", searchDistrict.toLowerCase().trim()));
      const querySnapshot = await getDocs(q);
      setDonors(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) { alert("Search error: " + error.message); }
    setSearching(false);
  };

  return (
    <div className="animated-background" style={{ minHeight: '100vh', padding: '40px 20px', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ maxWidth: '650px', margin: 'auto' }}>
        
        {/* HEADER: RED HEART */}
        <header style={{ textAlign: 'center', color: 'white', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '45px', margin: '0', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
            <Heart size={45} fill="#ff0000" color="#ff0000" /> Blood Link
          </h1>
          <p style={{ fontSize: '18px', opacity: '0.9' }}>Connecting Heroes with Those in Need</p>
        </header>

        {page === "find" && (
          <>
            <div style={cardStyle}>
              <h2 style={cardTitleStyle}><Search size={24} color="#e11d48" /> Find a Lifesaver</h2>
              <select value={searchBlood} onChange={(e) => setSearchBlood(e.target.value)} style={inputFieldStyle}>
                <option value="">Select Blood Group</option>
                {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(g => <option key={g} value={g}>{g}</option>)}
              </select>
              <input placeholder="Enter City name" value={searchDistrict} onChange={(e) => setSearchDistrict(e.target.value)} style={inputFieldStyle} />
              <button onClick={handleSearch} disabled={searching} style={searchBtnStyle}>
                {searching ? "Searching..." : "Search Donors"}
              </button>
            </div>

            {/* SEARCH RESULTS - WITH CALL & WHATSAPP */}
            {donors.map(donor => (
              <div key={donor.id} style={donorCardStyle}>
                <div style={{fontWeight: 'bold', fontSize: '20px'}}>{donor.name}</div>
                <div style={{display: 'flex', gap: '20px', marginTop: '10px', color: '#4b5563'}}>
                  <span style={{display: 'flex', alignItems: 'center', gap: '5px'}}><Droplet size={18} color="#e11d48" /> {donor.bloodGroup}</span>
                  <span style={{display: 'flex', alignItems: 'center', gap: '5px'}}><MapPin size={18} /> {donor.district}</span>
                </div>
                <div style={{display: 'flex', gap: '20px', marginTop: '15px'}}>
                  <a href={`tel:${donor.phone}`} style={callLinkStyle}><Phone size={18} /> Call</a>
                  <button onClick={() => handleNotify(donor.phone, donor.name, donor.bloodGroup)} style={waBtnStyle}>
                    <MessageSquare size={18} /> WhatsApp
                  </button>
                </div>
              </div>
            ))}

            {/* THICK WHITE GLOWING BOX */}
            <div className="glowing-border-box">
              <div className="animate-float">
                <Heart size={50} fill="white" color="white" style={{ marginBottom: '15px' }} />
                <h2 style={{ fontSize: '22px', color: 'white', fontWeight: 'bold', lineHeight: '1.4' }}>
                  If you also want to be a Blood Donor to save lives, click the button below! ✨
                </h2>
              </div>
              <button onClick={() => setPage("register")} style={greenBtnStyle}>
                Register Now <ArrowRight size={22} />
              </button>
            </div>
          </>
        )}

        {/* REGISTRATION PAGE */}
        {page === "register" && (
          <div style={cardStyle}>
            <button onClick={() => setPage("find")} style={backBtnStyle}><ArrowLeft size={18} /> Back</button>
            <h2 style={cardTitleStyle}><PlusCircle size={24} color="#e11d48" /> Donor Registration</h2>
            <form onSubmit={handleRegister}>
              <div style={inputGroup}><User size={18} color="#e11d48"/><input placeholder="Full Name" value={newName} onChange={(e) => setNewName(e.target.value)} style={inputInnerStyle} /></div>
              <div style={inputGroup}><Calendar size={18} color="#e11d48"/><input type="number" placeholder="Age" value={newAge} onChange={(e) => setNewAge(e.target.value)} style={inputInnerStyle} /></div>
              <div style={inputGroup}><Droplet size={18} color="#e11d48"/><input placeholder="Blood Group" value={newBlood} onChange={(e) => setNewBlood(e.target.value)} style={inputInnerStyle} /></div>
              <div style={inputGroup}><MapPin size={18} color="#e11d48"/><input placeholder="City Name" value={newDistrict} onChange={(e) => setNewDistrict(e.target.value)} style={inputInnerStyle} /></div>
              <div style={inputGroup}><Phone size={18} color="#e11d48"/><input placeholder="Phone Number" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} style={inputInnerStyle} /></div>
              <button type="submit" style={regBtnStyle}>Become a Lifesaver</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

// STYLES
const cardStyle = { background: '#ffffff', padding: '30px', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)', marginBottom: '30px' };
const cardTitleStyle = { fontSize: '24px', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', color: '#1f2937' };
const inputFieldStyle = { width: '100%', padding: '15px', marginBottom: '15px', borderRadius: '12px', border: '2px solid #f3f4f6', outline: 'none', fontSize: '16px', boxSizing: 'border-box' };
const inputGroup = { display: 'flex', alignItems: 'center', border: '2px solid #f3f4f6', borderRadius: '12px', marginBottom: '15px', padding: '0 15px', background: 'white' };
const inputInnerStyle = { width: '100%', padding: '15px', border: 'none', outline: 'none', fontSize: '16px', background: 'transparent' };
const searchBtnStyle = { width: '100%', padding: '16px', background: '#fd4943ff', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold', fontSize: '18px' };
const regBtnStyle = { width: '100%', padding: '16px', background: '#059669', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold', fontSize: '18px' };
const donorCardStyle = { background: 'white', padding: '20px', borderRadius: '18px', marginBottom: '15px', borderLeft: '10px solid #e11d48', boxShadow: '0 5px 15px rgba(0,0,0,0.05)' };
const callLinkStyle = { textDecoration: 'none', color: '#1d4ed8', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px' };
const waBtnStyle = { background: 'none', border: 'none', color: '#059669', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '16px' };
const backBtnStyle = { background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', marginBottom: '10px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px' };
const greenBtnStyle = { background: '#059669', color: 'white', border: '2px solid white', padding: '15px 35px', borderRadius: '50px', fontSize: '20px', fontWeight: 'bold', cursor: 'pointer', marginTop: '20px', display: 'inline-flex', alignItems: 'center', gap: '10px' };

export default App;