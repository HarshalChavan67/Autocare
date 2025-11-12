// User management and authentication
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.users = this.loadUsers();
        this.bookings = this.loadBookings();
    }

    loadUsers() {
        const stored = localStorage.getItem('autocare_users');
        if (stored) {
            return JSON.parse(stored);
        }
        
        // Default users
        const defaultUsers = [
            { username: 'admin', password: 'admin123', role: 'admin', name: 'Administrator' },
            { username: 'user', password: 'password123', role: 'user', name: 'Demo User' }
        ];
        
        localStorage.setItem('autocare_users', JSON.stringify(defaultUsers));
        return defaultUsers;
    }

    loadBookings() {
        const stored = localStorage.getItem('autocare_bookings');
        if (stored) {
            return JSON.parse(stored);
        }
        
        // Sample bookings
        const sampleBookings = [
            {
                id: 1,
                centerName: "Honda Service Center",
                customerName: "John Doe",
                customerPhone: "9876543210",
                customerEmail: "john@example.com",
                vehicleType: "motorcycle",
                vehicleBrand: "Honda",
                vehicleModel: "Activa",
                vehicleYear: 2020,
                serviceType: "General Service",
                serviceDate: "2024-01-15",
                serviceTime: "10:00 AM",
                specialRequests: "Please check brakes",
                status: "confirmed",
                createdAt: new Date().toISOString()
            }
        ];
        
        localStorage.setItem('autocare_bookings', JSON.stringify(sampleBookings));
        return sampleBookings;
    }

    login(username, password) {
        const user = this.users.find(u => u.username === username && u.password === password);
        if (user) {
            this.currentUser = user;
            localStorage.setItem('autocare_currentUser', JSON.stringify(user));
            return { success: true, user };
        }
        return { success: false, message: 'Invalid username or password' };
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('autocare_currentUser');
        window.location.href = 'index.html';
    }

    getCurrentUser() {
        if (this.currentUser) return this.currentUser;
        
        const stored = localStorage.getItem('autocare_currentUser');
        if (stored) {
            this.currentUser = JSON.parse(stored);
            return this.currentUser;
        }
        return null;
    }

    isLoggedIn() {
        return this.getCurrentUser() !== null;
    }

    isAdmin() {
        const user = this.getCurrentUser();
        return user && user.role === 'admin';
    }

    // Booking management
    createBooking(bookingData) {
        const booking = {
            id: Date.now(),
            ...bookingData,
            status: 'pending',
            createdAt: new Date().toISOString()
        };
        
        this.bookings.unshift(booking);
        this.saveBookings();
        return booking;
    }

    getBookings() {
        return this.bookings;
    }

    updateBookingStatus(bookingId, status) {
        const booking = this.bookings.find(b => b.id === bookingId);
        if (booking) {
            booking.status = status;
            this.saveBookings();
            return true;
        }
        return false;
    }

    deleteBooking(bookingId) {
        const index = this.bookings.findIndex(b => b.id === bookingId);
        if (index !== -1) {
            this.bookings.splice(index, 1);
            this.saveBookings();
            return true;
        }
        return false;
    }

    saveBookings() {
        localStorage.setItem('autocare_bookings', JSON.stringify(this.bookings));
    }

    getStats() {
        const totalBookings = this.bookings.length;
        const pendingBookings = this.bookings.filter(b => b.status === 'pending').length;
        const confirmedBookings = this.bookings.filter(b => b.status === 'confirmed').length;
        const completedBookings = this.bookings.filter(b => b.status === 'completed').length;

        return {
            totalBookings,
            pendingBookings,
            confirmedBookings,
            completedBookings
        };
    }
}

// Initialize auth manager
const authManager = new AuthManager();

// Utility functions
function showMessage(message, type = 'success', containerId = 'messageContainer') {
    let container = document.getElementById(containerId);
    if (!container) {
        container = document.createElement('div');
        container.id = containerId;
        container.style.position = 'fixed';
        container.style.top = '20px';
        container.style.right = '20px';
        container.style.zIndex = '1000';
        document.body.appendChild(container);
    }

    const messageDiv = document.createElement('div');
    messageDiv.className = `alert alert-${type}`;
    messageDiv.style.marginBottom = '10px';
    messageDiv.style.minWidth = '300px';
    messageDiv.innerHTML = message;

    container.appendChild(messageDiv);

    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

function redirectToLogin() {
    window.location.href = 'index.html';
}

function checkAuth() {
    if (!authManager.isLoggedIn()) {
        redirectToLogin();
        return false;
    }
    return true;
}

function checkAdmin() {
    if (!authManager.isAdmin()) {
        showMessage('Access denied. Admin privileges required.', 'error');
        setTimeout(() => {
            window.location.href = 'main.html';
        }, 2000);
        return false;
    }
    return true;
}

// Login page functionality
if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
    document.addEventListener('DOMContentLoaded', function() {
        const loginForm = document.getElementById('loginForm');
        
        if (loginForm) {
            loginForm.addEventListener('submit', function(e) {
                e.preventDefault();
                
                const username = document.getElementById('username').value;
                const password = document.getElementById('password').value;
                
                const result = authManager.login(username, password);
                
                if (result.success) {
                    showMessage('Login successful! Redirecting...', 'success');
                    
                    setTimeout(() => {
                        if (result.user.role === 'admin') {
                            window.location.href = 'admin.html';
                        } else {
                            window.location.href = 'main.html';
                        }
                    }, 1000);
                } else {
                    showMessage(result.message, 'error');
                }
            });
        }
        
        // If already logged in, redirect to appropriate page
        if (authManager.isLoggedIn()) {
            const user = authManager.getCurrentUser();
            if (user.role === 'admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'main.html';
            }
        }
    });
}

// Logout functionality
function setupLogout() {
    const logoutButtons = document.querySelectorAll('.logout-btn');
    logoutButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (confirm('Are you sure you want to logout?')) {
                authManager.logout();
            }
        });
    });
}