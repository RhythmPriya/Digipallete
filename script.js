// Wait for the DOM to fully load
document.addEventListener('DOMContentLoaded', function() {
    // Get reference to wallet elements
    const walletStatus = document.getElementById('wallet-status');
    const connectWalletBtn = document.getElementById('connect-wallet');
    const walletInfoContainer = document.getElementById('wallet-info-container');
    
    // Initialize wallet connection
    let provider;
    let signer;
    let ethBalance = "0.0000";
    
    // Connect wallet function
    async function connectWallet() {
        // Redirect to the dedicated wallet connection page
        window.location.href = "/connect-wallet.html";
    }
    
    // Function to check if wallet is already connected (called when returning from connect-wallet page)
    async function checkWalletConnection() {
        if (window.ethereum && localStorage.getItem('walletConnected') === 'true') {
            try {
                // Initialize provider
                provider = new ethers.providers.Web3Provider(window.ethereum);
                
                // Get accounts (non-prompting)
                const accounts = await provider.listAccounts();
                
                if (accounts.length > 0) {
                    // User already connected
                    signer = provider.getSigner();
                    
                    // Get and display connected address
                    const address = await signer.getAddress();
                    const shortAddress = address.substring(0, 6) + '...' + address.substring(address.length - 4);
                    
                    // Get network information
                    const network = await provider.getNetwork();
                    
                    // Get ETH balance
                    const balance = await provider.getBalance(address);
                    ethBalance = ethers.utils.formatEther(balance);
                    
                    // Update UI
                    walletStatus.textContent = `Connected: ${shortAddress}`;
                    walletStatus.classList.add('connected');
                    
                    // Display wallet info
                    displayWalletInfo(address, network, ethBalance);
                    
                    // Hide connect button if successfully connected
                    connectWalletBtn.style.display = 'none';
                    
                    // Add disconnect button
                    addDisconnectButton();
                    
                    return true;
                }
            } catch (err) {
                console.error("Error checking connection:", err);
                localStorage.removeItem('walletConnected');
            }
        }
        
        // Show connect button if not connected
        connectWalletBtn.style.display = 'block';
        walletStatus.textContent = "Wallet not connected";
        
        // Reset wallet info
        walletInfoContainer.innerHTML = `<div class="empty-state">Connect your wallet to view your information</div>`;
        
        return false;
    }
    
    // Display wallet information
    function displayWalletInfo(address, network, balance) {
        walletInfoContainer.innerHTML = `
            <div class="wallet-details-card">
                <div class="wallet-detail">
                    <span class="label">Address:</span>
                    <span class="value">${address}</span>
                </div>
                <div class="wallet-detail">
                    <span class="label">Network:</span>
                    <span class="value">${network.name} (Chain ID: ${network.chainId})</span>
                </div>
                <div class="wallet-detail">
                    <span class="label">Balance:</span>
                    <span class="value">${parseFloat(balance).toFixed(4)} ETH</span>
                </div>
                <button id="refresh-balance" class="btn btn-secondary">Refresh Balance</button>
            </div>
        `;
        
        // Add event listener to refresh balance button
        const refreshBalanceBtn = document.getElementById('refresh-balance');
        if (refreshBalanceBtn) {
            refreshBalanceBtn.addEventListener('click', async function() {
                try {
                    // Show loading indicator
                    this.textContent = "Refreshing...";
                    this.disabled = true;
                    
                    // Get latest balance
                    const latestBalance = await provider.getBalance(address);
                    const formattedBalance = ethers.utils.formatEther(latestBalance);
                    
                    // Update the balance display
                    const balanceElement = this.previousElementSibling;
                    balanceElement.textContent = `${parseFloat(formattedBalance).toFixed(4)} ETH`;
                    
                    // Reset button
                    this.textContent = "Refresh Balance";
                    this.disabled = false;
                    
                    // Show notification
                    showNotification('Balance updated successfully', 'success');
                } catch (err) {
                    console.error("Error refreshing balance:", err);
                    
                    // Reset button
                    this.textContent = "Refresh Balance";
                    this.disabled = false;
                    
                    // Show error notification
                    showNotification('Failed to refresh balance', 'error');
                }
            });
        }
    }
    
    // Add disconnect button next to status
    function addDisconnectButton() {
        // Check if disconnect button already exists
        if (!document.getElementById('disconnect-wallet')) {
            const disconnectBtn = document.createElement('button');
            disconnectBtn.id = 'disconnect-wallet';
            disconnectBtn.className = 'btn btn-secondary';
            disconnectBtn.textContent = 'Disconnect';
            disconnectBtn.addEventListener('click', disconnectWallet);
            
            // Add disconnect button after wallet status
            walletStatus.parentNode.insertBefore(disconnectBtn, walletStatus.nextSibling);
        }
    }
    
    // Disconnect wallet function
    function disconnectWallet() {
        localStorage.removeItem('walletConnected');
        localStorage.removeItem('walletAddress');
        localStorage.removeItem('walletNetwork');
        localStorage.removeItem('walletChainId');
        
        // Reset UI
        walletStatus.textContent = "Wallet not connected";
        walletStatus.classList.remove('connected');
        
        // Remove disconnect button
        const disconnectBtn = document.getElementById('disconnect-wallet');
        if (disconnectBtn) {
            disconnectBtn.remove();
        }
        
        // Show connect button
        connectWalletBtn.style.display = 'block';
        
        // Clear wallet info container
        walletInfoContainer.innerHTML = `<div class="empty-state">Connect your wallet to view your information</div>`;
        
        // Show notification
        showNotification('Wallet disconnected', 'info');
    }
    
    // Check for return from wallet connection page
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('walletConnected') === 'true') {
        localStorage.setItem('walletConnected', 'true');
        history.replaceState(null, '', window.location.pathname); // Remove query params
    }
    
    // Add event listener to connect wallet button
    connectWalletBtn.addEventListener('click', connectWallet);
    
    // Check if wallet is already connected
    checkWalletConnection();
    
    // Listen for account changes
    if (window.ethereum) {
        window.ethereum.on('accountsChanged', (accounts) => {
            if (accounts.length === 0) {
                // User disconnected
                disconnectWallet();
            } else {
                // Account changed
                checkWalletConnection();
            }
        });
        
        // Listen for chain changes
        window.ethereum.on('chainChanged', () => {
            // Reload the page to reflect new chain
            window.location.reload();
        });
    }
    
    // Show notification function
    function showNotification(message, type = 'info') {
        // Create notification element if it doesn't exist
        let notification = document.querySelector('.notification');
        
        if (!notification) {
            notification = document.createElement('div');
            notification.classList.add('notification');
            document.body.appendChild(notification);
        }
        
        // Set notification content and style
        notification.textContent = message;
        notification.className = 'notification'; // Reset classes
        notification.classList.add(type);
        
        // Show the notification
        notification.classList.add('show');
        
        // Hide after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
});
document.addEventListener('DOMContentLoaded', function() {
    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('nav a, .footer-links a');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // Only apply to internal links
            if (this.getAttribute('href').startsWith('#')) {
                e.preventDefault();
                const targetId = this.getAttribute('href');
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    window.scrollTo({
                        top: targetElement.offsetTop - 100,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });

    // Mobile menu toggle functionality
    const createMobileMenu = () => {
        const header = document.querySelector('header');
        
        // Create mobile menu button
        const mobileMenuBtn = document.createElement('button');
        mobileMenuBtn.classList.add('mobile-menu-btn');
        mobileMenuBtn.innerHTML = `
            <span class="menu-icon">
                <span class="bar"></span>
                <span class="bar"></span>
                <span class="bar"></span>
            </span>
        `;
        
        const nav = document.querySelector('nav');
        header.querySelector('.header-content').insertBefore(mobileMenuBtn, nav);
        
        // Toggle mobile menu
        mobileMenuBtn.addEventListener('click', () => {
            nav.classList.toggle('active');
            mobileMenuBtn.classList.toggle('active');
        });
    };
    
    // Only create mobile menu if window width is less than 768px
    if (window.innerWidth < 768) {
        createMobileMenu();
    }
    
    // Window resize handler
    window.addEventListener('resize', () => {
        const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        if (window.innerWidth < 768 && !mobileMenuBtn) {
            createMobileMenu();
        } else if (window.innerWidth >= 768 && mobileMenuBtn) {
            mobileMenuBtn.remove();
            document.querySelector('nav').classList.remove('active');
        }
    });

    // Image hover effects for artwork cards
    const artworkCards = document.querySelectorAll('.artwork-card');
    artworkCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            const img = this.querySelector('img');
            if (img) img.style.transform = 'scale(1.05)';
        });
        
        card.addEventListener('mouseleave', function() {
            const img = this.querySelector('img');
            if (img) img.style.transform = 'scale(1)';
        });
    });

    // Newsletter form validation
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const emailInput = this.querySelector('input[type="email"]');
            const email = emailInput.value.trim();
            
            // Basic email validation
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            
            if (!email || !emailPattern.test(email)) {
                showNotification('Please enter a valid email address', 'error');
                emailInput.classList.add('error');
            } else {
                // In real implementation, you would send this to your backend
                showNotification('Thank you for subscribing!', 'success');
                emailInput.value = '';
                emailInput.classList.remove('error');
            }
        });
    }

    // Notification system
    function showNotification(message, type = 'info') {
        // Create notification element if it doesn't exist
        let notification = document.querySelector('.notification');
        
        if (!notification) {
            notification = document.createElement('div');
            notification.classList.add('notification');
            document.body.appendChild(notification);
        }
        
        // Set notification content and style
        notification.textContent = message;
        notification.className = 'notification'; // Reset classes
        notification.classList.add(type);
        
        // Show the notification
        notification.classList.add('show');
        
        // Hide after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    // Search functionality
    const searchBar = document.querySelector('.search-bar input');
    const searchButton = document.querySelector('.search-icon');
    
    if (searchBar && searchButton) {
        searchButton.addEventListener('click', function() {
            handleSearch();
        });
        
        searchBar.addEventListener('keyup', function(e) {
            if (e.key === 'Enter') {
                handleSearch();
            }
        });
        
        function handleSearch() {
            const searchTerm = searchBar.value.trim();
            if (searchTerm) {
                // In a real app, you'd redirect to a search results page or filter content
                showNotification(`Searching for "${searchTerm}"...`, 'info');
                // Simulate search delay
                setTimeout(() => {
                    // This would typically be a redirect or API call
                    showNotification(`No results found for "${searchTerm}"`, 'info');
                }, 1500);
            }
        }
    }

    // Like/favorite functionality for artwork
    const implementFavoriteSystem = () => {
        // Create heart icons for each artwork card
        const artworkCards = document.querySelectorAll('.artwork-card');
        
        artworkCards.forEach(card => {
            const heartIcon = document.createElement('div');
            heartIcon.classList.add('favorite-icon');
            heartIcon.innerHTML = `
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" 
                          stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            `;
            
            card.querySelector('.artwork-image').appendChild(heartIcon);
            
            heartIcon.addEventListener('click', function(e) {
                e.stopPropagation();
                this.classList.toggle('active');
                
                // Get artwork name for notification
                const artworkName = card.querySelector('h3').textContent;
                
                if (this.classList.contains('active')) {
                    showNotification(`Added "${artworkName}" to favorites`, 'success');
                } else {
                    showNotification(`Removed "${artworkName}" from favorites`, 'info');
                }
            });
        });
    };
    
    implementFavoriteSystem();

    // Intersection Observer for animations
    const setupScrollAnimations = () => {
        const sections = document.querySelectorAll('section');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');
                    // Once the animation has played, we can unobserve
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1
        });
        
        sections.forEach(section => {
            observer.observe(section);
        });
    };
    
    setupScrollAnimations();

    // Add dynamic CSS for animated elements
    const style = document.createElement('style');
    style.textContent = `
        section {
            opacity: 0;
            transform: translateY(20px);
            transition: opacity 0.8s ease, transform 0.8s ease;
        }
        
        section.animated {
            opacity: 1;
            transform: translateY(0);
        }
        
        .favorite-icon {
            position: absolute;
            top: 20px;
            right: 20px;
            width: 40px;
            height: 40px;
            background-color: rgba(0, 0, 0, 0.5);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: transform 0.3s ease, background-color 0.3s ease;
            z-index: 1;
        }
        
        .favorite-icon:hover {
            transform: scale(1.1);
            background-color: rgba(0, 0, 0, 0.7);
        }
        
        .favorite-icon.active svg path {
            fill: #FF3D71;
            stroke: #FF3D71;
        }
        
        .notification {
            position: fixed;
            bottom: -100px;
            left: 50%;
            transform: translateX(-50%);
            padding: 15px 25px;
            border-radius: 8px;
            background-color: rgba(26, 26, 26, 0.95);
            color: white;
            font-weight: 500;
            transition: bottom 0.3s ease;
            z-index: 1000;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
        }
        
        .notification.show {
            bottom: 30px;
        }
        
        .notification.success {
            border-left: 4px solid #0AE0A5;
        }
        
        .notification.error {
            border-left: 4px solid #FF3D71;
        }
        
        .notification.info {
            border-left: 4px solid #00E8FF;
        }
        
        /* Mobile menu styles */
        @media (max-width: 767px) {
            nav {
                position: absolute;
                top: 80px;
                left: 0;
                right: 0;
                background-color: var(--dark-bg);
                padding: 20px;
                border-bottom: 1px solid var(--border-color);
                display: none;
            }
            
            nav.active {
                display: block;
            }
            
            nav ul {
                flex-direction: column;
            }
            
            nav li {
                margin: 15px 0;
            }
            
            .mobile-menu-btn {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 40px;
                height: 40px;
                background: none;
                border: none;
                cursor: pointer;
            }
            
            .menu-icon {
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                height: 24px;
                width: 30px;
            }
            
            .bar {
                height: 3px;
                width: 100%;
                background-color: white;
                border-radius: 3px;
                transition: all 0.3s ease;
            }
            
            .mobile-menu-btn.active .bar:nth-child(1) {
                transform: translateY(10px) rotate(45deg);
            }
            
            .mobile-menu-btn.active .bar:nth-child(2) {
                opacity: 0;
            }
            
            .mobile-menu-btn.active .bar:nth-child(3) {
                transform: translateY(-10px) rotate(-45deg);
            }
        }
    `;
    
    document.head.appendChild(style);
});

// Image Slider for Featured Artwork
/*const createImageSlider = () => {
    // First, check if there are featured artworks to create a slider
    const featuredArtworkContainer = document.querySelector('.hero-image');
    if (!featuredArtworkContainer) return;
    
    // Create slider container
    const sliderContainer = document.createElement('div');
    sliderContainer.classList.add('slider-container');
    
    // Sample featured artworks data (in a real app, this would come from a database)
    const featuredArtworks = [
        {
            img: "https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/122e2813-42b0-4ada-8d0a-20631b711365/di43wqg-14513bd8-1e7f-4875-b97e-8f8bd837eafd.png/v1/fill/w_1194,h_669,q_70,strp/cosmic_dreamer_by_mind_makers_di43wqg-pre.jpg?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7InBhdGgiOiJcL2ZcLzEyMmUyODEzLTQyYjAtNGFkYS04ZDBhLTIwNjMxYjcxMTM2NVwvZGk0M3dxZy0xNDUxM2JkOC0xZTdmLTQ4NzUtYjk3ZS04ZjhiZDgzN2VhZmQucG5nIiwiaGVpZ2h0IjoiPD0xMDc3Iiwid2lkdGgiOiI8PTE5MjAifV1dLCJhdWQiOlsidXJuOnNlcnZpY2U6aW1hZ2Uud2F0ZXJtYXJrIl0sIndtayI6eyJwYXRoIjoiXC93bVwvMTIyZTI4MTMtNDJiMC00YWRhLThkMGEtMjA2MzFiNzExMzY1XC9taW5kLW1ha2Vycy00LnBuZyIsIm9wYWNpdHkiOjk1LCJwcm9wb3J0aW9ucyI6MC40NSwiZ3Jhdml0eSI6ImNlbnRlciJ9fQ.7p7A8Busy1QHFhfXacwzDyDCigzEX4klLH5zi9u32QY",
            title: "Cosmic Daydream",
            artist: "Stellar Mind"
        },
        {
            img: "https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/d70397b1-3c21-4150-9b5e-4159c26486a4/djckzjq-186a39b4-6d74-4369-a87d-91dc1f3c8348.png/v1/fill/w_625,h_350,q_70,strp/the_storm_of_creation__a_cosmic_reckoning_by_odysseyorigins_djckzjq-350t.jpg?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7InBhdGgiOiJcL2ZcL2Q3MDM5N2IxLTNjMjEtNDE1MC05YjVlLTQxNTljMjY0ODZhNFwvZGpja3pqcS0xODZhMzliNC02ZDc0LTQzNjktYTg3ZC05MWRjMWYzYzgzNDgucG5nIiwiaGVpZ2h0IjoiPD03MTgiLCJ3aWR0aCI6Ijw9MTI4MCJ9XV0sImF1ZCI6WyJ1cm46c2VydmljZTppbWFnZS53YXRlcm1hcmsiXSwid21rIjp7InBhdGgiOiJcL3dtXC9kNzAzOTdiMS0zYzIxLTQxNTAtOWI1ZS00MTU5YzI2NDg2YTRcL29keXNzZXlvcmlnaW5zLTQucG5nIiwib3BhY2l0eSI6OTUsInByb3BvcnRpb25zIjowLjQ1LCJncmF2aXR5IjoiY2VudGVyIn19.1a9TNxF1PCj0Ij2wwOKRVCSCpkI3wTAvQYjTNQ2W3qA",
            title: "Digital Dystopia",
            artist: "VirtualVisionary"
        },
        {
            img: "https://sleepystories.net/wp-content/uploads/2024/08/dreams-of-cosmic-discovery_featuredImage-1024x585.png",
            title: "Neon Memories",
            artist: "ColorCoder"
        }
    ];
    // Create slider markup
    let sliderHtml = `<div class="featured-slider">`;
    
    featuredArtworks.forEach((artwork, index) => {
        sliderHtml += `
            <div class="slider-item ${index === 0 ? 'active' : ''}">
                <div class="featured-artwork">
                    <img src="${artwork.img}" alt="${artwork.title}">
                    <div class="artwork-info">
                        <h3>${artwork.title}</h3>
                        <p>by ${artwork.artist}</p>
                    </div>
                </div>
            </div>
        `;
    });
    
    // Add slider navigation
    sliderHtml += `
        <div class="slider-controls">
            <button class="slider-prev">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </button>
            <div class="slider-dots">
                ${featuredArtworks.map((_, index) => 
                    `<button class="slider-dot ${index === 0 ? 'active' : ''}" data-index="${index}"></button>`
                ).join('')}
            </div>
            <button class="slider-next">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </button>
        </div>
    </div>`;
    
    sliderContainer.innerHTML = sliderHtml;
    
    // Replace existing featured artwork with slider
    featuredArtworkContainer.innerHTML = '';
    featuredArtworkContainer.appendChild(sliderContainer);
    
    // Add slider functionality
    let currentSlide = 0;
    const slides = document.querySelectorAll('.slider-item');
    const dots = document.querySelectorAll('.slider-dot');
    const prevBtn = document.querySelector('.slider-prev');
    const nextBtn = document.querySelector('.slider-next');
    
    const goToSlide = (index) => {
        if (index < 0) index = slides.length - 1;
        if (index >= slides.length) index = 0;
        
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));
        
        slides[index].classList.add('active');
        dots[index].classList.add('active');
        currentSlide = index;
    };
    
    // Event listeners for slider controls
    prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
    nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
    
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => goToSlide(index));
    });
    
    // Auto-slide every 5 seconds
    setInterval(() => {
        goToSlide(currentSlide + 1);
    }, 5000);
    
    // Add slider styles
    const sliderStyles = document.createElement('style');
    sliderStyles.textContent = `
        .featured-slider {
            position: relative;
            width: 100%;
            height: 400px;
            overflow: hidden;
            border-radius: 20px;
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
        }
        
        .slider-item {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            opacity: 0;
            transition: opacity 0.8s ease;
        }
        
        .slider-item.active {
            opacity: 1;
            z-index: 1;
        }
        
        .slider-controls {
            position: absolute;
            bottom: 20px;
            left: 0;
            right: 0;
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 10px;
            z-index: 2;
        }
        
        .slider-prev, .slider-next {
            background-color: rgba(0, 0, 0, 0.5);
            border: none;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: background-color 0.3s ease;
        }
        
        .slider-prev:hover, .slider-next:hover {
            background-color: rgba(112, 0, 255, 0.7);
        }
        
        .slider-dots {
            display: flex;
            gap: 8px;
        }
        
        .slider-dot {
            width: 10px;
            height: 10px;
            border-radius: 50%;
            background-color: rgba(255, 255, 255, 0.3);
            border: none;
            cursor: pointer;
            transition: background-color 0.3s ease;
        }
        
        .slider-dot.active {
            background-color: white;
        }
    `;
    document.head.appendChild(sliderStyles);
};*/

// Load image slider when DOM is ready
//document.addEventListener('DOMContentLoaded', createImageSlider);

// Dark/Light mode toggle functionality
const implementThemeToggle = () => {
    // Create toggle button and add to header
    const userActions = document.querySelector('.user-actions');
    
    if (userActions) {
        const themeToggle = document.createElement('button');
        themeToggle.classList.add('theme-toggle');
        themeToggle.innerHTML = `
            <svg class="moon" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <svg class="sun" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <line x1="12" y1="1" x2="12" y2="3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <line x1="12" y1="21" x2="12" y2="23" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <line x1="1" y1="12" x2="3" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <line x1="21" y1="12" x2="23" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        `;
        
        // Insert before the login button
        userActions.insertBefore(themeToggle, userActions.querySelector('.btn-outline'));
        
        // Add styles for theme toggle
        const themeToggleStyles = document.createElement('style');
        themeToggleStyles.textContent = `
            .theme-toggle {
                background: none;
                border: none;
                width: 40px;
                height: 40px;
                border-radius: 50%;
                color: var(--light-text);
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: background-color 0.3s ease;
                margin-right: 10px;
                position: relative;
            }
            
            .theme-toggle:hover {
                background-color: rgba(255, 255, 255, 0.1);
            }
            
            .theme-toggle .sun {
                display: none;
            }
            
            body.light-mode .theme-toggle .moon {
                display: none;
            }
            
            body.light-mode .theme-toggle .sun {
                display: block;
            }
            
            /* Light mode styles */
            body.light-mode {
                --dark-bg: #F5F5F7;
                --card-bg: #FFFFFF;
                --light-card-bg: #EAEAEA;
                --light-text: #111111;
                --gray-text: #555555;
                --border-color: rgba(0, 0, 0, 0.1);
            }
            
            body.light-mode .artwork-info {
                background: linear-gradient(to top, rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0));
            }
            
            body.light-mode .artwork-info h3,
            body.light-mode .category-card h3 {
                color: #111111;
            }
            
            body.light-mode header {
                background-color: rgba(245, 245, 247, 0.8);
            }
        `;
        document.head.appendChild(themeToggleStyles);
        
        // Toggle between light and dark mode
        themeToggle.addEventListener('click', function() {
            document.body.classList.toggle('light-mode');
            
            // Save preference to local storage
            const isLightMode = document.body.classList.contains('light-mode');
            localStorage.setItem('theme', isLightMode ? 'light' : 'dark');
        });
        
        // Check for saved theme preference
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'light') {
            document.body.classList.add('light-mode');
        }
    }
};

// Load theme toggle functionality when DOM is ready
document.addEventListener('DOMContentLoaded', implementThemeToggle);