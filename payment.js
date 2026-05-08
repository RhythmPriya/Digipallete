let currentArt = null;

// Set current artwork from any page
function setCurrentArt(art) {
    currentArt = art;
}

function buyNow() {

    if (!currentArt) {
        alert("No artwork selected");
        return;
    }

    var options = {
        key: "YOUR_TEST_KEY_ID",
        amount: currentArt.price * 100,
        currency: "INR",
        name: "DIGIPALLETE",
        description: currentArt.title,

        handler: function (response) {

            alert("Payment Successful!");

            fetch("http://localhost:8080/digipallete-backend/SaveOrderServlet", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body:
                    "paymentId=" + response.razorpay_payment_id +
                    "&artId=" + currentArt.id +
                    "&status=success"
            });

            window.location.href = "success.html";
        }
    };

    var rzp = new Razorpay(options);
    rzp.open();
}