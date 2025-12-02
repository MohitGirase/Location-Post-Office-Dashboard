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

        if (!ip) {
            console.error("IP address not found in localStorage.");
            document.getElementById("ip-address").innerText = "Unavailable";
            return;
        }

        document.getElementById("ip-address").innerText = ip;

        try {
            // Fetch IP details safely
            const res = await fetch(`https://ipapi.co/${ip}/json/`);
            if (!res.ok) throw new Error("Failed to fetch IP details");

            const data = await res.json();

            // Fill top info
            document.getElementById("lat").innerText = data.latitude || "Not Available";
            document.getElementById("long").innerText = data.longitude || "Not Available";
            document.getElementById("city").innerText = data.city || "Not Available";
            document.getElementById("region").innerText = data.region || "Not Available";
            document.getElementById("org").innerText = data.org || "Not Available";
            document.getElementById("hostname").innerText = data.hostname || "Not Available";
            document.getElementById("timezone").innerText = data.timezone || "Not Available";

            // Date & Time
            if (data.timezone) {
                let dateTime = new Date().toLocaleString("en-US", {
                    timeZone: data.timezone,
                    timeStyle: "medium",
                    dateStyle: "full",
                });
                document.getElementById("datetime").innerText = dateTime;
            } else {
                document.getElementById("datetime").innerText = "Not Available";
            }

            // MAP
            if (data.latitude && data.longitude) {
                const mapURL = `https://maps.google.com/maps?q=${data.latitude},${data.longitude}&z=15&output=embed`;

                document.getElementById("map-container").innerHTML = `
                    <iframe width="100%" height="100%" style="border:0"
                    loading="lazy"
                    allowfullscreen
                    src="${mapURL}"></iframe>
                `;
            } else {
                document.getElementById("map-container").innerHTML =
                    "<p style='color:white;'>Map data unavailable.</p>";
            }

            // POST OFFICE FETCH
            const pincode = data.postal || "";
            document.getElementById("pincode").innerText = pincode || "Not Available";

            if (!pincode) {
                document.getElementById("message").innerText =
                    "No pincode found for this IP.";
                return;
            }

            const postRes = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);

            if (!postRes.ok) throw new Error("Failed to fetch postal data");

            const postData = await postRes.json();

            const postOffices = postData[0].PostOffice || [];

            document.getElementById("message").innerText =
                `Number of post offices found: ${postOffices.length}`;

            loadPostOffices(postOffices);

            // SEARCH FILTER
            const searchInput = document.getElementById("search-input");
            searchInput.addEventListener("input", () => {
                const query = searchInput.value.toLowerCase();
                const filtered = postOffices.filter(po =>
                    po.Name.toLowerCase().includes(query) ||
                    po.BranchType.toLowerCase().includes(query)
                );
                loadPostOffices(filtered);
            });

        } catch (error) {
            console.error("Error:", error);

            // Show fallback UI safely
            document.getElementById("message").innerText =
                "Unable to fetch data. Please try again later.";

            document.getElementById("map-container").innerHTML =
                "<p style='color:white;'>Map unavailable.</p>";
        }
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
