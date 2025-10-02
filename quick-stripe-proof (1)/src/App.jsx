import React, { useState, useEffect } from "react";

function rate(h){
  if (h <= 9) return 195;
  if (h <= 19) return 195 - ((h - 10) * (195 - 185)) / 9;
  if (h <= 40) return 180 - ((h - 20) * (180 - 160)) / 20;
  if (h <= 80) return 160 - ((h - 40) * (160 - 150)) / 40;
  if (h <= 120) return 150 - ((h - 80) * (150 - 145)) / 40;
  return 145;
}
function discount(h){
  if (h < 20) return 0;
  if (h <= 40) return 600 - 10 * (h - 20);
  return 400;
}

export default function App(){
  const [hours, setHours] = useState(15);
  const [loading, setLoading] = useState(false);
  const r = rate(hours);
  const subtotal = hours * r;
  const d = discount(hours);
  const total = Math.max(0, subtotal - d);

  async function handlePay(){
    try{
      setLoading(true);
      const res = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hours }),
      });
      const data = await res.json();
      if (data.url) {
        window.location = data.url;
      } else {
        const el = document.getElementById('err'); el.style.display='block';
      }
    }catch(e){
      const el = document.getElementById('err'); el.style.display='block';
    }finally{
      setLoading(false);
    }
  }

  useEffect(()=>{
    const params = new URLSearchParams(window.location.search);
    if (params.get('success') === 'true') {
      const ok = document.getElementById('ok'); ok.style.display='inline-block';
    }
    if (params.get('canceled') === 'true') {
      const er = document.getElementById('err'); er.textContent='Canceled at checkout.'; er.style.display='inline-block';
    }
  }, [])

  return (
    <div className="card">
      <h1>Stripe Proof — Hours Slider</h1>
      <p className="muted">Move the slider, then pay in Stripe test mode.</p>

      <div className="row"><div>Hours</div><div className="big">{hours}</div></div>
      <input type="range" min="0" max="120" step="1" value={hours} onChange={(e)=>setHours(parseInt(e.target.value))} />
      <div className="row"><div>Rate/hr</div><div className="big">${r.toFixed(2)}</div></div>
      <div className="row"><div>Subtotal</div><div className="big">${subtotal.toFixed(2)}</div></div>
      <div className="row"><div>Discount</div><div className="big">-${d.toFixed(2)}</div></div>
      <div className="row"><div>Total</div><div className="big">${total.toFixed(2)}</div></div>

      <button className="btn" disabled={loading} onClick={handlePay}>
        {loading ? "Creating session..." : `Pay $${total.toFixed(2)} (test)`}
      </button>
      <div id="ok" className="ok">Success! Thank you — payment completed.</div>
      <div id="err" className="err">Something went wrong. Check your Stripe key and logs.</div>

      <p className="muted" style={{marginTop:12}}>
        Test card: 4242 4242 4242 4242, any future expiry, any CVC/ZIP.
      </p>
    </div>
  );
}
