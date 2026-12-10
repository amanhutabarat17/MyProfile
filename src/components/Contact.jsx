import { useState } from "react";
import { IconMail, IconMapPin, IconGithub, IconLinkedin, IconWhatsapp } from "./Icons";
import { Title, Magnetic } from "./ui";

export default function Contact() {
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  const contactInfo = [
    {
      icon: IconMail,
      label: "Email",
      value: "hutabarataman21@gmail.com",
      href: "mailto:hutabarataman21@gmail.com",
    },
    {
      icon: IconGithub,
      label: "GitHub",
      value: "github.com/amanhutabarat17",
      href: "https://github.com/amanhutabarat17",
    },
    {
      icon: IconLinkedin,
      label: "LinkedIn",
      value: "Aman Haggai Hutabarat",
      href: "https://www.linkedin.com/in/aman-haggai-hutabarat-2ab6b1298",
    },
    {
      icon: IconMapPin,
      label: "Lokasi",
      value: "Sumedang, Jawa Barat ",
      href: null,
    },
    {
      icon: IconWhatsapp,
      label: "WhatsApp",
      value: "082375448129",
      href: "https://wa.me/6282375448129",
    },
  ];

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("sending");

    const form = e.target;
    const data = new FormData(form);

    try {
      const res = await fetch("https://formspree.io/f/mdavjnpk", {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });

      if (res.ok) {
        setStatus("sent");
        form.reset();
      } else {
        setStatus("error");
      }
    } catch (err) {
      setStatus("error");
    }
  }

  return (
    <section id="contact" className="section contact">
      <Title>Get In Touch</Title>
      <div className="contact-grid">
        <div>
          <p className="desc">Saya terbuka untuk peluang baru, kolaborasi, maupun sekadar ngobrol soal teknologi. Jangan ragu untuk menghubungi saya!</p>
          <ul className="reach">
            {contactInfo.map(({ icon: Icon, label, value, href }) => (
              <li key={label}>
                <Magnetic as="span" className="ico"><Icon width="18" height="18" /></Magnetic>
                <span>
                  <small>{label}</small>
                  {href ? <a href={href} target="_blank" rel="noopener noreferrer">{value}</a> : value}
                </span>
              </li>
            ))}
          </ul>
        </div>
        {status === "sent" ? (
          <div className="sent" role="status">
            <h3>Pesan terkirim!</h3>
            <p>Terima kasih sudah menghubungi saya. Saya akan membalas secepatnya.</p>
            <button className="btn" onClick={() => setStatus("idle")}>Kirim pesan lain</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <label>Nama<input type="text" name="nama" required placeholder="Nama kamu" /></label>
            <label>Email<input type="email" name="email" required placeholder="email@kamu.com" /></label>
            <label>Pesan<textarea name="pesan" required rows={5} placeholder="Tulis pesanmu di sini..." /></label>
            <Magnetic type="submit" className="btn solid" disabled={status === "sending"}>
              {status === "sending" ? "Mengirim..." : "Kirim Pesan"}
            </Magnetic>
            {status === "error" && <p className="error">Gagal mengirim pesan. Coba lagi atau hubungi lewat email/WA.</p>}
          </form>
        )}
      </div>
      <footer>© {new Date().getFullYear()} Aman Haggai Hutabarat</footer>
    </section>
  );
}
