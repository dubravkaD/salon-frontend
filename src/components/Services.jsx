import "./Services.css";

export default function Services() {
    const services=[
        "Friziranje",
        "Tretmani lica i nega kože",
        "Nokti",
        "Šminkanje",
        "Spa i masaža",
    ];

    /*
    "Friziranje",
    "Tretmani lica i nega kože",
    "Nokti",
    "Šminkanje",
    "Spa i masaža",
    */
    return (
        <section className="services" id="services">
            <h3>Kategorije usluge u pondi</h3>
            <div className="services-grid">
                {services.map((service, i) => (
                    <div key= {i}className="service-card">{service}</div>
                ))}
            </div>
        </section>
    );
}