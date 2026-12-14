
function calculateFare() {

    let from = document.getElementById("from").value.trim();
    let to = document.getElementById("to").value.trim();

    if (from === "" || to === "") {
        alert("Please enter both starting location and destination!");
        return;
    }

    if (from.toLowerCase() === to.toLowerCase()) {
        alert("Starting location and destination cannot be the same!");
        return;
    }

    // Sample journey details for demonstration
    let distance = 10;
    let travelTime = 30;
    let farePerKm = 2.50;

    let totalFare = distance * farePerKm;

    document.getElementById("route").innerHTML =
        "From: " + from + " → To: " + to;

    document.getElementById("distance").innerHTML =
        "Distance: " + distance + " km";

    document.getElementById("time").innerHTML =
        "Estimated Travel Time: " + travelTime + " minutes";

    document.getElementById("fare").innerHTML =
        "Estimated Fare: ₹" + totalFare.toFixed(2);

    document.getElementById("result").style.display = "block";
}
