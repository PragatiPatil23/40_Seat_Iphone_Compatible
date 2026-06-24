document.addEventListener("DOMContentLoaded", function () {

    let socket;
    const seatGrid = document.getElementById("seatGrid");

    // ======================
    // CREATE SEATS
    // ======================
    function createSeats() {

        for (let row = 0; row < 8; row++) {

            for (let col = 0; col < 5; col++) {

                let seatNo = row * 5 + col + 1;

                let div = document.createElement("div");

                div.className = "seat occupied";
                div.id = "S" + seatNo;

                div.innerHTML = `
                    <img class="seat-img" src="seat_red_png.png">
                    <div class="seat-number">${seatNo}</div>
                    <div class="belt-circle belt-off"></div>
                `;

                seatGrid.appendChild(div);

                // Create aisle after 3rd seat
                if (col == 2) {

                    let aisle = document.createElement("div");
                    aisle.className = "aisle";

                    seatGrid.appendChild(aisle);
                }
            }
        }
    }

    createSeats();

    // ======================
    // WEBSOCKET CONNECTION
    // ======================
    function connectWebSocket() {

        socket = new WebSocket("ws://192.168.1.71:81");
        // Change IP according to Master #2

        socket.onopen = function () {

            console.log("WebSocket Connected");

        };

        socket.onmessage = function (event) {

            try {

                let parsed = JSON.parse(event.data);

                parsed.forEach(item => {

                    let seatId = item[0];
                    let seatVal = item[1];
                    let beltVal = item[2];

                    let seat = document.getElementById(seatId);

                    if (!seat) return;

                    let img = seat.querySelector(".seat-img");
                    let circle = seat.querySelector(".belt-circle");

                    // Seat status
                    if (seatVal == 1) {

                        seat.classList.remove("occupied");
                        seat.classList.add("empty");

                        img.src = "Seat_Green_png.png";

                    }
                    else {

                        seat.classList.remove("empty");
                        seat.classList.add("occupied");

                        img.src = "seat_red_png.png";

                    }

                    // Belt status
                    circle.classList.remove("belt-on", "belt-off");

                    if (beltVal == 1)
                        circle.classList.add("belt-on");
                    else
                        circle.classList.add("belt-off");

                });

            }
            catch (err) {

                console.log("JSON Error:", err);

            }
        };

        socket.onclose = function () {

            console.log("Disconnected");

            // Reconnect automatically
            setTimeout(connectWebSocket, 1000);

        };

        socket.onerror = function (err) {

            console.log("WebSocket Error");

        };
    }

    connectWebSocket();

});