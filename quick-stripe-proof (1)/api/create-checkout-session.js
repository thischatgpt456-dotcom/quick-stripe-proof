import Stripe from 'stripe';

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') return res.status(405).end();
    const { hours } = req.body || {};
    const h = Number(hours);
    if (!h || Number.isNaN(h)) {
      return res.status(400).json({ error: 'Missing or invalid hours' });
    }

    const rate = (x) => {
      if (x <= 9) return 195;
      if (x <= 19) return 195 - ((x - 10) * (195 - 185)) / 9;
      if (x <= 40) return 180 - ((x - 20) * (180 - 160)) / 20;
      if (x <= 80) return 160 - ((x - 40) * (160 - 150)) / 40;
      if (x <= 120) return 150 - ((x - 80) * (150 - 145)) / 40;
      return 145;
    };
    const discount = (x) => (x < 20 ? 0 : x <= 40 ? 600 - 10 * (x - 20) : 400);

    const subtotal = h * rate(h);
    const total = Math.max(0, subtotal - discount(h));
    const amountInCents = Math.round(total * 100);

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2024-06-20' });

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: `Tutoring — ${h} hour${h === 1 ? '' : 's'}` },
          unit_amount: amountInCents,
        },
        quantity: 1,
      }],
      success_url: `${req.headers.origin}/?success=true`,
      cancel_url: `${req.headers.origin}/?canceled=true`,
    });

    return res.status(200).json({ url: session.url });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Checkout session error' });
  }
}
