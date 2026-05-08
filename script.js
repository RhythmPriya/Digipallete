// API Base URL
const API_BASE_URL = 'http://localhost:8080/digipallete-backend';

// Smart Contract Configuration
const CONTRACT_ADDRESS = '0xYourContractAddressHere'; // Replace with your deployed contract address
const digiPaletteABI = [
    {
      "inputs": [],
      "stateMutability": "nonpayable",
      "type": "constructor"
    },
    {
      "inputs": [
        {
          "internalType": "string",
          "name": "_title",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "_imageUrl",
          "type": "string"
        },
        {
          "internalType": "uint256",
          "name": "_price",
          "type": "uint256"
        }
      ],
      "name": "addArtwork",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "name": "artworks",
      "outputs": [
        {
          "internalType": "string",
          "name": "title",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "imageUrl",
          "type": "string"
        },
        {
          "internalType": "uint256",
          "name": "price",
          "type": "uint256"
        },
        {
          "internalType": "address",
          "name": "owner",
          "type": "address"
        },
        {
          "internalType": "bool",
          "name": "sold",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "_id",
          "type": "uint256"
        }
      ],
      "name": "buyArtwork",
      "outputs": [],
      "stateMutability": "payable",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "getAllArtworks",
      "outputs": [
        {
          "components": [
            {
              "internalType": "string",
              "name": "title",
              "type": "string"
            },
            {
              "internalType": "string",
              "name": "imageUrl",
              "type": "string"
            },
            {
              "internalType": "uint256",
              "name": "price",
              "type": "uint256"
            },
            {
              "internalType": "address",
              "name": "owner",
              "type": "address"
            },
            {
              "internalType": "bool",
              "name": "sold",
              "type": "bool"
            }
          ],
          "internalType": "struct DigiPalette.Artwork[]",
          "name": "",
          "type": "tuple[]"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "owner",
      "outputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    }
];

// ==================== Authentication Functions ====================

function isUserLoggedIn() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    return token && user;
}

function getAuthenticatedUser() {
    try {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
        console.error('Error parsing user data:', error);
        return null;
    }
}

function getAuthToken() {
    return localStorage.getItem('token');
}

function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    localStorage.removeItem('walletConnected');
    localStorage.removeItem('walletAddress');
    localStorage.removeItem('walletNetwork');
    localStorage.removeItem('walletChainId');
    localStorage.removeItem('walletBalance');
    
    alert('You have been logged out successfully');
    window.location.href = 'login.html';
}

// ==================== Wallet Functions ====================

function isWalletConnected() {
    return localStorage.getItem('walletConnected') === 'true';
}

function getWalletInfo() {
    return {
        address: localStorage.getItem('walletAddress'),
        network: localStorage.getItem('walletNetwork'),
        chainId: localStorage.getItem('walletChainId'),
        balance: localStorage.getItem('walletBalance')
    };
}

async function linkWalletToAccount(walletAddress) {
    const authToken = getAuthToken();
    
    if (!authToken) {
        console.log('User not logged in');
        return false;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/wallet/link`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'Authorization': `Bearer ${authToken}`
            },
            body: new URLSearchParams({
                walletAddress: walletAddress
            })
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            const user = JSON.parse(localStorage.getItem('user'));
            user.walletAddress = walletAddress;
            localStorage.setItem('user', JSON.stringify(user));
            return true;
        } else {
            console.error('Failed to link wallet:', data.error);
            return false;
        }
    } catch (error) {
        console.error('Error linking wallet:', error);
        return false;
    }
}

function updateWalletUI() {
    const walletStatus = document.getElementById('wallet-status');
    const connectBtn = document.getElementById('connect-wallet');
    const walletInfoContainer = document.getElementById('wallet-info-container');
    
    if (!walletStatus || !connectBtn || !walletInfoContainer) return;
    
    if (isWalletConnected()) {
        const walletInfo = getWalletInfo();
        
        walletStatus.textContent = `Connected: ${walletInfo.address.substring(0, 6)}...${walletInfo.address.substring(38)}`;
        walletStatus.style.color = '#00E8FF';
        
        connectBtn.textContent = 'Disconnect Wallet';
        connectBtn.classList.add('connected');
        
        walletInfoContainer.innerHTML = `
            <div style="background: var(--card-bg); border-radius: 12px; padding: 24px; border: 1px solid var(--border-color);">
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px;">
                    <div>
                        <h4 style="color: var(--gray-text); font-size: 0.9rem; margin-bottom: 8px;">Wallet Address</h4>
                        <p style="color: var(--light-text); font-family: 'Courier New', monospace; font-size: 0.9rem; word-break: break-all;">
                            ${walletInfo.address}
                        </p>
                    </div>
                    <div>
                        <h4 style="color: var(--gray-text); font-size: 0.9rem; margin-bottom: 8px;">Balance</h4>
                        <p style="color: var(--secondary-color); font-size: 1.5rem; font-weight: 600;">
                            ${parseFloat(walletInfo.balance).toFixed(4)} ETH
                        </p>
                    </div>
                    <div>
                        <h4 style="color: var(--gray-text); font-size: 0.9rem; margin-bottom: 8px;">Network</h4>
                        <p style="color: var(--light-text); font-weight: 500;">
                            ${walletInfo.network} (${walletInfo.chainId})
                        </p>
                    </div>
                </div>
                <div style="margin-top: 20px; text-align: center;">
                    <button onclick="refreshWalletBalance()" style="padding: 10px 20px; background: var(--card-bg); border: 1px solid var(--border-color); color: var(--light-text); border-radius: 8px; cursor: pointer;">
                        🔄 Refresh Balance
                    </button>
                </div>
            </div>
        `;
    } else {
        walletStatus.textContent = 'Wallet not connected';
        walletStatus.style.color = '#AAAAAA';
        connectBtn.textContent = 'Connect Wallet';
        connectBtn.classList.remove('connected');
        walletInfoContainer.innerHTML = '<div class="empty-state">Connect your wallet to view your information</div>';
    }
}

async function refreshWalletBalance() {
    if (!window.ethereum) {
        alert('MetaMask not installed');
        return;
    }
    
    try {
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const accounts = await provider.listAccounts();
        
        if (accounts.length > 0) {
            const balance = await provider.getBalance(accounts[0]);
            const ethBalance = ethers.utils.formatEther(balance);
            
            localStorage.setItem('walletBalance', ethBalance);
            updateWalletUI();
            
            showNotification('Balance refreshed successfully!', 'success');
        }
    } catch (error) {
        console.error('Error refreshing balance:', error);
        showNotification('Failed to refresh balance', 'error');
    }
}

function setupWalletConnection() {
    const connectBtn = document.getElementById('connect-wallet');
    
    if (!connectBtn) return;
    
    connectBtn.addEventListener('click', () => {
        if (isWalletConnected()) {
            if (confirm('Are you sure you want to disconnect your wallet?')) {
                localStorage.removeItem('walletConnected');
                localStorage.removeItem('walletAddress');
                localStorage.removeItem('walletNetwork');
                localStorage.removeItem('walletChainId');
                localStorage.removeItem('walletBalance');
                updateWalletUI();
                showNotification('Wallet disconnected successfully', 'info');
            }
        } else {
            if (!isUserLoggedIn()) {
                alert('Please login first to connect your wallet');
                window.location.href = 'login.html';
            } else {
                window.location.href = 'connect-wallet.html';
            }
        }
    });
}

// ==================== Smart Contract Functions ====================

async function getContract() {
    if (!window.ethereum) {
        throw new Error('MetaMask not installed');
    }
    
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    return new ethers.Contract(CONTRACT_ADDRESS, digiPaletteABI, signer);
}

async function buyArtwork(artworkId, priceInEth) {
    try {
        if (!isWalletConnected()) {
            alert('Please connect your wallet first');
            window.location.href = 'connect-wallet.html';
            return;
        }
        
        const contract = await getContract();
        const priceInWei = ethers.utils.parseEther(priceInEth.toString());
        
        showNotification('Processing transaction...', 'info');
        
        const tx = await contract.buyArtwork(artworkId, { value: priceInWei });
        
        showNotification('Transaction submitted. Waiting for confirmation...', 'info');
        
        await tx.wait();
        
        showNotification('Artwork purchased successfully!', 'success');
        
        // Refresh balance after purchase
        setTimeout(() => refreshWalletBalance(), 2000);
        
    } catch (error) {
        console.error('Error buying artwork:', error);
        showNotification('Failed to purchase artwork', 'error');
    }
}

async function loadArtworksFromBlockchain() {
    try {
        const contract = await getContract();
        const artworks = await contract.getAllArtworks();
        
        console.log('Loaded artworks from blockchain:', artworks);
        return artworks;
        
    } catch (error) {
        console.error('Error loading artworks:', error);
        return [];
    }
}

// ==================== UI Update Functions ====================

function updateHeaderForUser() {
    const loginButton = document.querySelector('.btn-outline');
    
    if (!loginButton) return;
    
    if (isUserLoggedIn()) {
        const user = getAuthenticatedUser();
        const firstName = user.fullName.split(' ')[0];
        
        const userMenu = document.createElement('div');
        userMenu.style.cssText = 'position: relative; display: inline-block;';
        
        const userButton = document.createElement('button');
        userButton.className = 'btn btn-outline';
        userButton.textContent = `👤 ${firstName}`;
        userButton.style.cursor = 'pointer';
        
        const dropdown = document.createElement('div');
        dropdown.style.cssText = `
            display: none;
            position: absolute;
            right: 0;
            background-color: var(--card-bg);
            min-width: 200px;
            box-shadow: 0 8px 16px rgba(0,0,0,0.2);
            border-radius: 8px;
            z-index: 1000;
            margin-top: 10px;
            border: 1px solid var(--border-color);
        `;
        
        dropdown.innerHTML = `
            <a href="#" id="dashboard-link" style="display: block; padding: 12px 16px; color: var(--light-text); text-decoration: none;">
            📊 Dashboard
            </a>

            <a href="my-gallery.html" style="display: block; padding: 12px 16px; color: var(--light-text); text-decoration: none;">
            🎨 My Gallery
            </a>
            
            <a href="connect-wallet.html" style="display: block; padding: 12px 16px; color: var(--light-text); text-decoration: none;">
                💰 Wallet: ${isWalletConnected() ? '✓ Connected' : '✗ Not Connected'}
            </a>
            <a href="#" style="display: block; padding: 12px 16px; color: var(--light-text); text-decoration: none;">
                ⚙️ Settings
            </a>
            <a href="#" id="logout-link" style="display: block; padding: 12px 16px; color: var(--accent-color); text-decoration: none; border-top: 1px solid var(--border-color);">
                🚪 Logout
            </a>
        `;
        
        userButton.addEventListener('click', (e) => {
            e.preventDefault();
            dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
        });
        
        document.addEventListener('click', (e) => {
            if (!userMenu.contains(e.target)) {
                dropdown.style.display = 'none';
            }
        });
        
        userMenu.appendChild(userButton);
        userMenu.appendChild(dropdown);
        
        loginButton.parentNode.replaceChild(userMenu, loginButton);
        
        setTimeout(() => {
            const logoutLink = document.getElementById('logout-link');
            if (logoutLink) {
                logoutLink.addEventListener('click', (e) => {
                    e.preventDefault();
                    logout();
                });
            }
        }, 100);
        setTimeout(() => {
            const dashboardLink = document.getElementById('dashboard-link');
            if (dashboardLink) {
                dashboardLink.addEventListener('click', (e) => {
                    e.preventDefault();
                    window.location.href = "dashboard.html";  
                });
            }
        }, 100);
    }
}

function showNotification(message, type = 'info') {
    let notification = document.querySelector('.notification');
    
    if (!notification) {
        notification = document.createElement('div');
        notification.classList.add('notification');
        document.body.appendChild(notification);
    }
    
    notification.textContent = message;
    notification.className = 'notification';
    notification.classList.add(type);
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// ==================== Page Load Handlers ====================

document.addEventListener('DOMContentLoaded', () => {
    updateHeaderForUser();
    updateWalletUI();
    setupWalletConnection();
    
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('walletConnected') === 'true') {
        setTimeout(() => {
            showNotification('Wallet connected successfully!', 'success');
            window.history.replaceState({}, document.title, window.location.pathname);
        }, 500);
    }
});

// Listen for MetaMask events
if (window.ethereum) {
    window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length === 0) {
            localStorage.removeItem('walletConnected');
            localStorage.removeItem('walletAddress');
            localStorage.removeItem('walletNetwork');
            localStorage.removeItem('walletChainId');
            localStorage.removeItem('walletBalance');
            updateWalletUI();
        } else if (isWalletConnected()) {
            location.reload();
        }
    });
    
    window.ethereum.on('chainChanged', () => {
        location.reload();
    });
}

// Make functions globally available
window.refreshWalletBalance = refreshWalletBalance;
window.buyArtwork = buyArtwork;
window.loadArtworksFromBlockchain = loadArtworksFromBlockchain;