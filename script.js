// -------------------------------
// PAGE 1 → GET USER IP + REDIRECT
// -------------------------------
async function getUserIP() {
    try {
        const res = await fetch("https://api.ipify.org?format=json");
        const data = await res.json();
        return data.ip;
    } catch (err) {
        console.error("Error fetching IP:", err);
        return "Not Found";
    }
}

if (document.querySelector(".starting-page")) {
    window.onload = async () => {
        const ip = await getUserIP();
        document.querySelector(".ip-address-header").innerHTML =
            `Your Current IP Address is ${ip}`;

        document.querySelector(".get-started").addEventListener("click", () => {
            localStorage.setItem("userIP", ip);
            window.location.href = "dashboard.html";
        });
    };
}

// -------------------------------
// PAGE 2 → FETCH IP DATA
// -------------------------------
if (document.getElementById("ip-address")) {
    window.onload = async () => {
        const ip = localStorage.getItem("userIP");

        if (!ip) return;

        document.getElementById("ip-address").innerText = ip;

        // Fetch IP details
        const res = await fetch(`https://ipapi.co/${ip}/json/`);
        const data = await res.json();

        // Fill top info
        document.getElementById("lat").innerText = data.latitude || "...";
        document.getElementById("long").innerText = data.longitude || "...";
        document.getElementById("city").innerText = data.city || "...";
        document.getElementById("region").innerText = data.region || "...";
        document.getElementById("org").innerText = data.org || "...";
        document.getElementById("hostname").innerText = data.hostname || "...";
        document.getElementById("timezone").innerText = data.timezone || "...";

        // Show Date & Time
        let dateTime = new Date().toLocaleString("en-US", {
            timeZone: data.timezone,
            timeStyle: "medium",
            dateStyle: "full",
        });
        document.getElementById("datetime").innerText = dateTime;

        // GOOGLE MAP EMBED
        const mapURL = `https://maps.google.com/maps?q=${data.latitude},${data.longitude}&z=15&output=embed`;

        document.getElementById("map-container").innerHTML = `
            <iframe width="100%" height="100%" style="border:0"
            loading="lazy"
            allowfullscreen
            src="${mapURL}"></iframe>
        `;

        // FETCH POST OFFICES
        const pincode = data.postal || "";
        document.getElementById("pincode").innerText = pincode;

        const postRes = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
        const postData = await postRes.json();

        const postOffices = postData[0].PostOffice || [];
        document.getElementById("message").innerText =
            `Number of pincode(s) found: ${postOffices.length}`;

        // Populate Cards
        loadPostOffices(postOffices);

        // SEARCH
        const searchInput = document.getElementById("search-input");
        searchInput.addEventListener("input", () => {
            const filtered = postOffices.filter(po =>
                po.Name.toLowerCase().includes(searchInput.value.toLowerCase()) ||
                po.BranchType.toLowerCase().includes(searchInput.value.toLowerCase())
            );
            loadPostOffices(filtered);
        });
    };
}

// -------------------------------
// FUNCTION → LOAD POST OFFICE CARDS
// -------------------------------
function loadPostOffices(offices) {
    const grid = document.getElementById("card-grid");
    grid.innerHTML = "";

    offices.forEach(po => {
        const card = document.createElement("div");
        card.className = "card";

        card.innerHTML = `
            <div>Name: <span>${po.Name}</span></div>
            <div>Branch Type: <span>${po.BranchType}</span></div>
            <div>Delivery Status: <span>${po.DeliveryStatus}</span></div>
            <div>District: <span>${po.District}</span></div>
            <div>Division: <span>${po.Division}</span></div>
        `;

        grid.appendChild(card);
    });
}
