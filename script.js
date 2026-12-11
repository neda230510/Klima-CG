
let podaci = [];
let grafikoni = [];

const mjeseci = [
    "Januar", "Februar", "Mart", "April",
    "Maj", "Jun", "Jul", "Avgust",
    "Septembar", "Oktobar", "Novembar", "Decembar"
];

const grad = document.getElementById("grad");
const godina = document.getElementById("godina");
const mjesec = document.getElementById("mjesec");
const kultura = document.getElementById("kultura");

const statistika = document.getElementById("statistika");
const opis = document.getElementById("opisRezultata");
const zakljucak = document.getElementById("zakljucak");
const prostorGrafikona = document.getElementById("grafikoni");


// PARAMETRI PREDIKCIJE

godina.innerHTML = `
    <option value="2026">2026</option>
    <option value="2027">2027</option>
`;

mjesec.innerHTML = "";

for (let i = 0; i < mjeseci.length; i++) {

    mjesec.innerHTML += `
        <option value="${i + 1}">
            ${mjeseci[i]}
        </option>
    `;
}

mjesec.value = "12";


// UCITAVANJE JSON PODATAKA

fetch("podaci.json")
    .then(odgovor => {

        if (!odgovor.ok) {
            throw new Error("Greska");
        }

        return odgovor.json();
    })
    .then(rezultati => {

        podaci = rezultati;

        opis.innerText =
            "Odaberite lokaciju i period za koji želite predikciju.";
    })
    .catch(() => {

        opis.innerText =
            "Greška prilikom učitavanja podataka.";
    });


// BRISANJE PRETHODNIH REZULTATA

function ocistiRezultate() {

    for (let grafikon of grafikoni) {
        grafikon.destroy();
    }

    grafikoni = [];

    statistika.innerHTML = "";
    prostorGrafikona.innerHTML = "";
    zakljucak.innerHTML = "";
}


// RACUNANJE PROSJEKA

function prosjek(niz) {

    if (niz.length === 0) {
        return null;
    }

    let zbir = 0;

    for (let broj of niz) {
        zbir += broj;
    }

    return zbir / niz.length;
}


// PRIKAZ VRIJEDNOSTI

function prikaziVrijednost(vrijednost, jedinica) {

    if (!Number.isFinite(vrijednost)) {
        return "Nema dostupnih podataka";
    }

    return vrijednost.toFixed(1) + " " + jedinica;
}


// STATISTICKE KARTICE

function kartica(naslov, vrijednost) {

    statistika.innerHTML += `
        <div class="statistika-kartica">
            <p>${naslov}</p>
            <h3>${vrijednost}</h3>
        </div>
    `;
}


// LINEARNA REGRESIJA

function linearnaRegresija(x, y, buducaGodina) {

    if (x.length < 3 || y.length < 3) {
        return null;
    }

    const sredinaX = prosjek(x);
    const sredinaY = prosjek(y);

    let brojilac = 0;
    let imenilac = 0;

    for (let i = 0; i < x.length; i++) {

        brojilac +=
            (x[i] - sredinaX) *
            (y[i] - sredinaY);

        imenilac +=
            (x[i] - sredinaX) ** 2;
    }

    if (imenilac === 0) {
        return null;
    }

    const a = brojilac / imenilac;
    const b = sredinaY - a * sredinaX;

    return a * buducaGodina + b;
}


// TABELA ISTORIJSKIH PODATAKA

function prikaziIstorijskePodatke(
    rezultati,
    prosjecnaTemp,
    prosjecnePad
) {

    let tabela = `
        <div class="grafikon">

            <h3>Istorijski podaci korišćeni za predikciju</h3>

            <p>
                Meteorološki podaci za odabrani mjesec
                tokom prethodnih godina.
            </p>

            <table class="istorijska-tabela">

                <thead>
                    <tr>
                        <th>Godina</th>
                        <th>Temperatura</th>
                        <th>Padavine</th>
                    </tr>
                </thead>

                <tbody>
    `;

    for (let p of rezultati) {

        tabela += `
            <tr>

                <td>${p.godina}</td>

                <td>
                    ${prikaziVrijednost(p.temperatura, "°C")}
                </td>

                <td>
                    ${prikaziVrijednost(p.padavine, "mm")}
                </td>

            </tr>
        `;
    }

    tabela += `
                <tr>

                    <th>Prosjek</th>

                    <th>
                        ${prikaziVrijednost(prosjecnaTemp, "°C")}
                    </th>

                    <th>
                        ${prikaziVrijednost(prosjecnePad, "mm")}
                    </th>

                </tr>

                </tbody>

            </table>

        </div>
    `;

    prostorGrafikona.innerHTML = tabela;
}


// CRTANJE GRAFIKONA

function nacrtajGrafikon(
    naslov,
    oznake,
    vrijednosti,
    jedinica
) {

    const div = document.createElement("div");

    div.className = "grafikon";

    const h3 = document.createElement("h3");
    h3.innerText = naslov;

    const canvas = document.createElement("canvas");

    div.appendChild(h3);
    div.appendChild(canvas);

    prostorGrafikona.appendChild(div);

    const boje = [];

    for (let i = 0; i < vrijednosti.length; i++) {

        if (i === vrijednosti.length - 1) {

            boje.push("#d29b45");

        } else {

            boje.push("#39724e");
        }
    }

    const grafikon = new Chart(canvas, {

        type: "bar",

        data: {

            labels: oznake,

            datasets: [{
                label: jedinica,
                data: vrijednosti,
                backgroundColor: boje
            }]
        },

        options: {

            responsive: true,

            scales: {
                y: {
                    beginAtZero: true
                }
            },

            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });

    grafikoni.push(grafikon);

    const legenda = document.createElement("p");

    legenda.innerHTML = `
        <span style="color:#39724e">■</span>
        Istorijski podaci

        &nbsp;&nbsp;

        <span style="color:#d29b45">■</span>
        Predikcija
    `;

    div.appendChild(legenda);
}


// PREPORUKE PREMA POLJOPRIVREDNOJ KULTURI

function preporukaZaKulturu() {

    let preporuka = "";

    switch (kultura.value) {

        case "paradajz":

            preporuka = `
                <ul>
                    <li>
                        Održavati ujednačenu vlažnost zemljišta.
                    </li>

                    <li>
                        Razmotriti navodnjavanje kap po kap.
                    </li>

                    <li>
                        Malčirati zemljište radi očuvanja vlage.
                    </li>
                </ul>
            `;

            break;

        case "krompir":

            preporuka = `
                <ul>
                    <li>
                        Posebno pratiti vlažnost tokom
                        formiranja krtola.
                    </li>

                    <li>
                        Izbjegavati prezasićenost
                        zemljišta vodom.
                    </li>
                </ul>
            `;

            break;

        case "vinovaLoza":

            preporuka = `
                <ul>
                    <li>
                        Pratiti vlažnost zemljišta
                        u zoni korijena.
                    </li>

                    <li>
                        Prilagoditi navodnjavanje
                        fazi razvoja grožđa.
                    </li>
                </ul>
            `;

            break;

        case "maslina":

            preporuka = `
                <ul>
                    <li>
                        Prilagoditi navodnjavanje
                        starosti stabala.
                    </li>

                    <li>
                        Posebno pratiti potrebe za
                        vodom tokom razvoja plodova.
                    </li>
                </ul>
            `;

            break;

        case "jabuka":

            preporuka = `
                <ul>
                    <li>
                        Pratiti dostupnost vode
                        tokom razvoja plodova.
                    </li>

                    <li>
                        Razmotriti malčiranje zemljišta
                        radi očuvanja vlage.
                    </li>
                </ul>
            `;

            break;

        case "kukuruz":

            preporuka = `
                <ul>
                    <li>
                        Posebno pratiti potrebe za vodom
                        tokom cvjetanja i formiranja zrna.
                    </li>

                    <li>
                        Prilagoditi navodnjavanje
                        fazi razvoja biljke.
                    </li>
                </ul>
            `;

            break;
    }

    return preporuka;
}


// PREPORUKE I INDIKATOR NAVODNJAVANJA

function preporukaZaNavodnjavanje(
    odstupanjeTemp,
    odstupanjePad,
    odabraniMjesec
) {

    let boja = "";
    let nivo = "";
    let glavniSavjet = "";
    let dodatniSavjet = "";


    // ODREDJIVANJE NIVOA UPOZORENJA

    if (
        odstupanjeTemp === null ||
        odstupanjePad === null
    ) {

        boja = "siva";
        nivo = "Nedovoljno podataka";

        glavniSavjet =
            "Pratiti stvarne vremenske uslove i vlažnost zemljišta.";

        dodatniSavjet =
            "Nema dovoljno podataka za procjenu meteoroloških uslova.";

    } else if (
        odstupanjePad < -20 &&
        odstupanjeTemp > 0
    ) {

        boja = "crvena";
        nivo = "Pojačano praćenje";

        glavniSavjet =
            "Planirati rezerve vode i razmotriti efikasnije metode navodnjavanja.";

        dodatniSavjet =
            "Model procjenjuje više temperature i manje padavina u odnosu na istorijski prosjek.";

    } else if (
        odstupanjePad < -20 ||
        odstupanjeTemp > 0
    ) {

        boja = "zuta";
        nivo = "Povećan oprez";

        glavniSavjet =
            "Redovno pratiti vlažnost zemljišta i planirati dostupnost vode.";

        dodatniSavjet =
            "Model ukazuje na značajno smanjenje padavina ili povećanje temperature.";

    } else if (odstupanjePad > 20) {

        boja = "zelena";
        nivo = "Redovno praćenje – povećane padavine";

        glavniSavjet =
            "Izbjegavati nepotrebno navodnjavanje i pratiti zadržavanje vode u zemljištu.";

        dodatniSavjet =
            "Razmotriti sakupljanje kišnice za kasniju upotrebu.";

    } else {

        boja = "zelena";
        nivo = "Redovno praćenje";

        glavniSavjet =
            "Navodnjavanje prilagoditi stvarnim potrebama biljaka.";

        dodatniSavjet =
            "Model ne ukazuje na povećanu temperaturu ili značajno smanjenje padavina.";
    }


    // SEZONSKE PREPORUKE

    let sezonskiSavjet = "";

    if (
        odabraniMjesec >= 6 &&
        odabraniMjesec <= 8
    ) {

        sezonskiSavjet =
            "Ukoliko je navodnjavanje potrebno, obavljati ga u ranim jutarnjim ili večernjim časovima radi smanjenja isparavanja.";

    } else if (
        odabraniMjesec === 12 ||
        odabraniMjesec === 1 ||
        odabraniMjesec === 2
    ) {

        sezonskiSavjet =
            "Voditi računa o niskim temperaturama i mogućnosti smrzavanja.";

    } else if (
        odabraniMjesec >= 3 &&
        odabraniMjesec <= 5
    ) {

        sezonskiSavjet =
            "Pratiti stanje zemljišta tokom sjetve i početnog razvoja biljaka, ukoliko je kultura u toj fazi.";

    } else {

        sezonskiSavjet =
            "Prilagoditi navodnjavanje jesenjim uslovima i fazi razvoja kulture.";
    }


    // KONACAN PRIKAZ PREPORUKA

    return `

        <div class="indikator ${boja}">

            <div class="nivo-upozorenja">

                <span class="krug"></span>

                ${nivo}

            </div>

            <p class="naslov-savjeta">
                Najvažnija preporuka
            </p>

            <h3>${glavniSavjet}</h3>

            <p>${dodatniSavjet}</p>

        </div>

        <div class="preporuka-kultura">

            <h3>
                Preporuke za odabranu kulturu:
                ${kultura.options[kultura.selectedIndex].text}
            </h3>

            ${preporukaZaKulturu()}

            <p>
                <strong>Sezonska preporuka:</strong>
                ${sezonskiSavjet}
            </p>

            <p class="napomena-kultura">
                Preporuke za kulturu primjenjuju se
                tokom njene aktivne faze razvoja.
            </p>

        </div>
    `;
}


// GLAVNA FUNKCIJA KLIMATSKOG KALKULATORA

function izvrsiPredikciju() {

    ocistiRezultate();

    if (podaci.length === 0) {

        opis.innerText = "Podaci nijesu učitani.";
        return;
    }

    const buducaGodina = Number(godina.value);
    const odabraniMjesec = Number(mjesec.value);

    const rezultati = podaci.filter(p =>
        p.grad === grad.value &&
        p.mjesec === odabraniMjesec &&
        p.godina >= 2023 &&
        p.godina <= 2025
    );

    rezultati.sort((a, b) => a.godina - b.godina);

    if (rezultati.length === 0) {

        opis.innerText = "Nema dostupnih podataka.";
        return;
    }

    opis.innerText =
        grad.value + " – " +
        mjeseci[odabraniMjesec - 1] + " " +
        buducaGodina + ".";


    // IZDVAJANJE VALIDNIH PODATAKA

    const podaciTemp = rezultati.filter(p =>
        Number.isFinite(p.temperatura)
    );

    const podaciPad = rezultati.filter(p =>
        Number.isFinite(p.padavine)
    );

    const temperature = podaciTemp.map(p =>
        p.temperatura
    );

    const padavine = podaciPad.map(p =>
        p.padavine
    );


    // ISTORIJSKI PROSJECI

    const prosjecnaTemp = prosjek(temperature);

    const prosjecnePad = prosjek(padavine);


    // PREDIKCIJA

    const procjenaTemp = linearnaRegresija(
        podaciTemp.map(p => p.godina),
        temperature,
        buducaGodina
    );

    let procjenaPad = linearnaRegresija(
        podaciPad.map(p => p.godina),
        padavine,
        buducaGodina
    );


    // NEGATIVNA KOLICINA PADAVINA NIJE MOGUCA

    const negativnaProcjena =
        procjenaPad !== null && procjenaPad < 0;

    if (negativnaProcjena) {

        procjenaPad = null;
    }


    // RACUNANJE ODSTUPANJA

    let odstupanjeTemp = null;
    let odstupanjePad = null;

    if (
        procjenaTemp !== null &&
        prosjecnaTemp !== null
    ) {

        odstupanjeTemp =
            procjenaTemp - prosjecnaTemp;
    }

    if (
        procjenaPad !== null &&
        prosjecnePad !== null &&
        prosjecnePad > 0
    ) {

        odstupanjePad =
            (procjenaPad - prosjecnePad) /
            prosjecnePad * 100;
    }


    // PRIKAZ GLAVNIH REZULTATA

    kartica(
        "Predikcija temperature za " + buducaGodina,
        prikaziVrijednost(procjenaTemp, "°C")
    );

    kartica(
        "Predikcija padavina za " + buducaGodina,
        prikaziVrijednost(procjenaPad, "mm")
    );

    kartica(
        "Odstupanje temperature",
        prikaziVrijednost(odstupanjeTemp, "°C")
    );

    kartica(
        "Odstupanje padavina",
        prikaziVrijednost(odstupanjePad, "%")
    );


    // ISTORIJSKI PODACI

    prikaziIstorijskePodatke(
        rezultati,
        prosjecnaTemp,
        prosjecnePad
    );


    // PRIPREMA PODATAKA ZA GRAFIKONE

    const oznake = rezultati.map(p =>
        p.godina.toString()
    );

    oznake.push(buducaGodina + " – procjena");

    const tempGrafikon = rezultati.map(p =>
        p.temperatura
    );

    const padGrafikon = rezultati.map(p =>
        p.padavine
    );

    tempGrafikon.push(procjenaTemp);
    padGrafikon.push(procjenaPad);


    // GRAFICKI PRIKAZ

    nacrtajGrafikon(
        "Istorijske i predviđene temperature",
        oznake,
        tempGrafikon,
        "Temperatura (°C)"
    );

    nacrtajGrafikon(
        "Istorijske i predviđene padavine",
        oznake,
        padGrafikon,
        "Padavine (mm)"
    );


    // NAPOMENE O OGRANICENJIMA

    let dodatnaNapomena = "";

    if (
        temperature.length < 3 ||
        padavine.length < 3
    ) {

        dodatnaNapomena += `
            <p>
                Za pojedine godine nema dostupnih
                meteoroloških podataka u izvještajima
                ZHMS-a. Prosjeci su izračunati iz
                dostupnih mjerenja.
            </p>
        `;
    }

    if (negativnaProcjena) {

        dodatnaNapomena += `
            <p>
                Model je izračunao negativnu količinu
                padavina, zbog čega procjena padavina
                nije prikazana.
            </p>
        `;
    }

    if (buducaGodina === 2027) {

        dodatnaNapomena += `
            <p>
                Procjena za 2027. godinu ima dodatnu
                neizvjesnost zbog dužeg perioda
                predikcije.
            </p>
        `;
    }

    const danas = new Date();

    if (
        buducaGodina < danas.getFullYear() ||
        (
            buducaGodina === danas.getFullYear() &&
            odabraniMjesec < danas.getMonth() + 1
        )
    ) {

        dodatnaNapomena += `
            <p>
                Odabrani period je već prošao.
                Rezultat predstavlja retrospektivnu
                demonstraciju modela.
            </p>
        `;

    } else if (
        buducaGodina === danas.getFullYear() &&
        odabraniMjesec === danas.getMonth() + 1
    ) {

        dodatnaNapomena += `
            <p>
                Odabrani mjesec je već počeo.
                Procjena se odnosi na cijeli mjesec
                i ne uključuje aktuelna mjerenja.
            </p>
        `;
    }


    // KONACAN SAVJET POLJOPRIVREDNIKU

    zakljucak.innerHTML = `

        <h3>Preporuke za racionalno navodnjavanje</h3>

        <p>
            <strong>
                ${grad.value} –
                ${mjeseci[odabraniMjesec - 1]}
                ${buducaGodina}.
            </strong>
        </p>

        ${preporukaZaNavodnjavanje(
            odstupanjeTemp,
            odstupanjePad,
            odabraniMjesec
        )}

        <h3>Doprinos Zelenoj agendi</h3>

        <p>
            Racionalno korišćenje vodnih resursa,
            očuvanje zemljišta, održiva poljoprivreda
            i prilagođavanje klimatskim promjenama.
        </p>

        <div class="napomena">

            <p>
                Predikcija je demonstracionog karaktera
                i zasnovana je na linearnoj regresiji
                i podacima ZHMS-a za period 2023–2025.
                godine.
            </p>

            <p>
                Tri godine podataka nijesu dovoljne
                za pouzdanu klimatsku prognozu.
                Indikator i prag odstupanja od 20%
                predstavljaju demonstraciona pravila
                aplikacije, a ne zvanični agronomski
                standard ili procjenu rizika od suše.
            </p>

            <p>
                Preporuke treba prilagoditi stvarnim
                vremenskim uslovima, vlažnosti zemljišta
                i fazi razvoja biljaka.
            </p>

            ${dodatnaNapomena}

        </div>
    `;
}


// POKRETANJE KALKULATORA

document.getElementById("analiziraj").onclick =
    izvrsiPredikciju;
