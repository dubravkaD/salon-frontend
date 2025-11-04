import "./Footer.css";

export default function Footer() {
  return (
    <footer id="contact">
      <p>© 2025 Salon Trač</p>
      <div className="hours" id="hours">
        <h3>Posetite nas</h3>
        <p><strong>Lokacija:</strong> Solunska 50, Beograd</p>
        <p><strong>Radno vreme:</strong></p>
        <p>Ponedeljak-Petak: 9:00 - 20:00</p>
        <p>Subota i Nedelja: Zatvoreno</p>
      </div>
      <p><strong>Kontakti:</strong></p>
      <p><strong>Email:</strong> salon.trac@example.com</p>
      <p>
        <a href="#">Instagram</a>• <a href="#">Facebook</a>• <a href="#">TikTok</a>
      </p>
    </footer>
  );
}