// Current artwork data
let currentArtwork = {
    title: "Neon Genesis",
    artist: "CyberNova",
    category: "Illustration",
    price: 249.00,
    selectedLicense: "personal"
};

// Initialize purchase page
function initializePurchase() {
    setupLicenseSelection();
    setupPurchaseButton();
    setupPaymentMethods();
    setupModalControls();
    setupPaymentButtons();
}

// License selection
function setupLicenseSelection() {
    const licenseOptions = document.querySelectorAll('.license-option');
    
    licenseOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Remove selected class from all
            licenseOptions.forEach(opt => opt.classList.remove('selected'));
            
            // Add selected class to clicked option
            this.classList.add('selected');
            
            // Check the radio button
            const radio = this.querySelector('input[type="radio"]');
            radio.checked = true;
            
            // Update price
            const newPrice = parseFloat(this.dataset.price);
            currentArtwork.price = newPrice;
            currentArtwork.selectedLicense = this.dataset.license;
            
            document.getElementById('artwork-price').textContent = `$${newPrice.toFixed(2)}`;
        });
    });
}

// Purchase button
function setupPurchaseButton() {
    const purchaseBtn = document.getElementById('purchase-btn');
    
    purchaseBtn.addEventListener('click', function() {
        openPaymentModal();
    });
}

// Open payment modal
function openPaymentModal() {
    const modal = document.getElementById('payment-modal');
    
    // Update summary
    document.getElementById('summary-artwork').textContent = currentArtwork.title;
    document.getElementById('summary-license').textContent = 
        currentArtwork.selectedLicense === 'personal' ? 'Personal Use' : 'Commercial Use';
    document.getElementById('summary-price').textContent = `$${currentArtwork.price.toFixed(2)}`;
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close modal
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Setup modal controls
function setupModalControls() {
    const modalClose = document.getElementById('modal-close');
    const modalOverlay = document.getElementById('modal-overlay');
    
    if (modalClose) {
        modalClose.addEventListener('click', () => closeModal('payment-modal'));
    }
    
    if (modalOverlay) {
        modalOverlay.addEventListener('click', () => closeModal('payment-modal'));
    }
    
    // Escape key to close
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal('payment-modal');
            closeModal('success-modal');
        }
    });
}

// Payment method selection
function setupPaymentMethods() {
    const paymentMethods = document.querySelectorAll('.payment-method-header');
    
    paymentMethods.forEach(header => {
        header.addEventListener('click', function() {
            const radio = this.querySelector('input[type="radio"]');
            radio.checked = true;
            
            // Hide all payment bodies
            document.querySelectorAll('.payment-method-body').forEach(body => {
                body.style.display = 'none';
            });
            
            // Show selected payment body
            const body = this.nextElementSibling;
            if (body && body.classList.contains('payment-method-body')) {
                body.style.display = 'block';
            }
        });
    });
    
    // Show UPI by default
    document.querySelector('#upi-method .payment-method-body').style.display = 'block';
}

// Setup payment buttons
function setupPaymentButtons() {
    // UPI Payment
    const upiPayBtn = document.getElementById('upi-pay-btn');
    if (upiPayBtn) {
        upiPayBtn.addEventListener('click', processUPIPayment);
    }
    
    // Wallet Payment
    const walletBtns = document.querySelectorAll('.wallet-btn');
    walletBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const wallet = this.dataset.wallet;
            processWalletPayment(wallet);
        });
    });
    
    // Card Payment
    const cardPayBtn = document.getElementById('card-pay-btn');
    if (cardPayBtn) {
        cardPayBtn.addEventListener('click', processCardPayment);
    }
    
    // Success modal buttons
    const downloadBtn = document.getElementById('download-btn');
    if (downloadBtn) {
        downloadBtn.addEventListener('click', downloadArtwork);
    }
    
    const viewPurchasesBtn = document.getElementById('view-purchases-btn');
    if (viewPurchasesBtn) {
        viewPurchasesBtn.addEventListener('click', () => {
            window.location.href = 'my-purchases.html';
        });
    }
}

// Process UPI Payment
function processUPIPayment() {
    const upiId = document.getElementById('upi-id').value.trim();
    
    if (!upiId) {
        alert('Please enter your UPI ID');
        return;
    }
    
    if (!validateUPI(upiId)) {
        alert('Please enter a valid UPI ID (e.g., yourname@paytm)');
        return;
    }
    
    // Show loading state
    const btn = document.getElementById('upi-pay-btn');
    const originalText = btn.innerHTML;
    btn.innerHTML = 'Processing...';
    btn.disabled = true;
    
    // Simulate payment processing
    setTimeout(() => {
        btn.innerHTML = originalText;
        btn.disabled = false;
        
        // In production, you would integrate with actual payment gateway
        // For demo, we'll show success
        showSuccessModal();
    }, 2000);
}

// Process Wallet Payment
function processWalletPayment(wallet) {
    console.log(`Processing payment with ${wallet}`);
    
    // Show loading
    alert(`Redirecting to ${wallet} payment gateway...`);
    
    // Simulate payment
    setTimeout(() => {
        // In production, redirect to actual payment gateway
        showSuccessModal();
    }, 1500);
}

// Process Card Payment
function processCardPayment() {
    const cardNumber = document.getElementById('card-number').value.trim();
    const cardExpiry = document.getElementById('card-expiry').value.trim();
    const cardCVV = document.getElementById('card-cvv').value.trim();
    const cardName = document.getElementById('card-name').value.trim();
    
    // Validate card details
    if (!cardNumber || !cardExpiry || !cardCVV || !cardName) {
        alert('Please fill in all card details');
        return;
    }
    
    if (!validateCardNumber(cardNumber.replace(/\s/g, ''))) {
        alert('Please enter a valid card number');
        return;
    }
    
    if (!validateExpiry(cardExpiry)) {
        alert('Please enter a valid expiry date (MM/YY)');
        return;
    }
    
    if (cardCVV.length < 3) {
        alert('Please enter a valid CVV');
        return;
    }
    
    // Show loading
    const btn = document.getElementById('card-pay-btn');
    const originalText = btn.innerHTML;
    btn.innerHTML = 'Processing...';
    btn.disabled = true;
    
    // Simulate payment processing
    setTimeout(() => {
        btn.innerHTML = originalText;
        btn.disabled = false;
        
        // In production, process through payment gateway
        showSuccessModal();
    }, 2000);
}

// Show success modal
function showSuccessModal() {
    closeModal('payment-modal');
    const successModal = document.getElementById('success-modal');
    successModal.classList.add('active');
    
    // Send purchase confirmation (in production)
    console.log('Purchase completed:', currentArtwork);
}

// Download artwork
function downloadArtwork() {
    // In production, this would download the actual file
    alert('Downloading artwork...\n\nIn production, this would download the high-resolution file to your device.');
    
    // Simulate download
    console.log('Downloading:', currentArtwork.title);
    
    // Close modal after download starts
    setTimeout(() => {
        closeModal('success-modal');
    }, 1000);
}

// Validation functions
function validateUPI(upiId) {
    // Basic UPI validation (format: username@provider)
    const upiRegex = /^[\w.-]+@[\w.-]+$/;
    return upiRegex.test(upiId);
}

function validateCardNumber(cardNumber) {
    // Basic Luhn algorithm for card validation
    if (!/^\d{13,19}$/.test(cardNumber)) return false;
    
    let sum = 0;
    let isEven = false;
    
    for (let i = cardNumber.length - 1; i >= 0; i--) {
        let digit = parseInt(cardNumber[i]);
        
        if (isEven) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }
        
        sum += digit;
        isEven = !isEven;
    }
    
    return sum % 10 === 0;
}

function validateExpiry(expiry) {
    // Format: MM/YY
    const expiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;
    if (!expiryRegex.test(expiry)) return false;
    
    const [month, year] = expiry.split('/');
    const currentYear = new Date().getFullYear() % 100;
    const currentMonth = new Date().getMonth() + 1;
    
    const expiryYear = parseInt(year);
    const expiryMonth = parseInt(month);
    
    if (expiryYear < currentYear) return false;
    if (expiryYear === currentYear && expiryMonth < currentMonth) return false;
    
    return true;
}

// Format card number input
document.addEventListener('DOMContentLoaded', function() {
    const cardNumberInput = document.getElementById('card-number');
    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\s/g, '');
            let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
            e.target.value = formattedValue;
        });
    }
    
    // Format expiry input
    const expiryInput = document.getElementById('card-expiry');
    if (expiryInput) {
        expiryInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.substring(0, 2) + '/' + value.substring(2, 4);
            }
            e.target.value = value;
        });
    }
    
    // Only allow numbers in CVV
    const cvvInput = document.getElementById('card-cvv');
    if (cvvInput) {
        cvvInput.addEventListener('input', function(e) {
            e.target.value = e.target.value.replace(/\D/g, '');
        });
    }
});

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializePurchase);
} else {
    initializePurchase();
}