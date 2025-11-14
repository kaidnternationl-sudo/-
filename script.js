document.addEventListener('DOMContentLoaded', function() {
    // التحكم في القائمة الجانبية
    const hamburgerMenu = document.getElementById('hamburgerMenu');
    const sideMenu = document.getElementById('sideMenu');
    const closeMenu = document.getElementById('closeMenu');
    const overlay = document.getElementById('overlay');
    
    function openSideMenu() {
        sideMenu.classList.add('active');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    function closeSideMenu() {
        sideMenu.classList.remove('active');
        overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
    
    hamburgerMenu.addEventListener('click', openSideMenu);
    closeMenu.addEventListener('click', closeSideMenu);
    overlay.addEventListener('click', closeSideMenu);
    
    // إغلاق القائمة عند النقر على رابط
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            closeSideMenu();
            
            // محاكاة الانتقال للصفحات الأخرى
            const linkText = this.querySelector('.nav-text').textContent;
            simulatePageTransition(linkText);
        });
    });

    // التحكم في قائمة التابعين
    const dependentCheckbox = document.getElementById('dependent-coverage');
    const dependentTypeGroup = document.getElementById('dependentTypeGroup');
    
    dependentCheckbox.addEventListener('change', function() {
        if (this.checked) {
            dependentTypeGroup.style.display = 'block';
            dependentTypeGroup.style.animation = 'slideDown 0.3s ease-out';
        } else {
            dependentTypeGroup.style.animation = 'slideUp 0.3s ease-out';
            setTimeout(() => {
                dependentTypeGroup.style.display = 'none';
            }, 250);
        }
    });

    // تحديد تواريخ البدء والانتهاء
    const startDateInput = document.getElementById('start-date');
    const endDateInput = document.getElementById('end-date');
    
    // تعيين الحد الأدنى والأقصى لتاريخ البدء
    const today = new Date();
    const maxStartDate = new Date();
    maxStartDate.setMonth(today.getMonth() + 6);
    
    startDateInput.min = formatDate(today);
    startDateInput.max = formatDate(maxStartDate);
    
    // تحديث الحد الأدنى والأقصى لتاريخ الانتهاء عند تغيير تاريخ البدء
    startDateInput.addEventListener('change', function() {
        if (this.value) {
            const startDate = new Date(this.value);
            const minEndDate = new Date(startDate);
            const maxEndDate = new Date(startDate);
            maxEndDate.setMonth(startDate.getMonth() + 12);
            
            endDateInput.min = formatDate(minEndDate);
            endDateInput.max = formatDate(maxEndDate);
            endDateInput.disabled = false;
            
            // تحديث الملخص في صفحة الدفع
            updateCoveragePeriod(startDate, maxEndDate);
        } else {
            endDateInput.disabled = true;
        }
    });

    // تحديث تاريخ الانتهاء عند تغيير تاريخ البدء
    endDateInput.addEventListener('change', function() {
        if (startDateInput.value && this.value) {
            const startDate = new Date(startDateInput.value);
            const endDate = new Date(this.value);
            updateCoveragePeriod(startDate, endDate);
        }
    });

    // زر الحصول على عرض السعر
    const getQuoteBtn = document.getElementById('getQuoteBtn');
    getQuoteBtn.addEventListener('click', function(e) {
        e.preventDefault();
        
        if (validateForm()) {
            showLoadingAnimation();
            
            // محاكاة تحميل البيانات
            setTimeout(() => {
                navigateToCheckout();
            }, 1500);
        }
    });

    // تحديث بيانات الملخص عند تغيير الحقول
    document.getElementById('destination').addEventListener('change', function() {
        document.getElementById('summary-destination').textContent = this.options[this.selectedIndex].text;
    });

    document.querySelectorAll('input[name="visa-type"]').forEach(radio => {
        radio.addEventListener('change', function() {
            document.getElementById('summary-visa').textContent = this.nextElementSibling.textContent;
        });
    });

    document.querySelectorAll('input[name="program-type"]').forEach(radio => {
        radio.addEventListener('change', function() {
            document.getElementById('summary-plan').textContent = this.nextElementSibling.textContent;
        });
    });

    // زر العودة للنموذج
    document.getElementById('backToForm').addEventListener('click', function() {
        navigateToForm();
    });

    // Saudi Banks Selection
    document.querySelectorAll('.bank-card').forEach(card => {
        card.addEventListener('click', function() {
            // Remove active from all cards
            document.querySelectorAll('.bank-card').forEach(c => c.classList.remove('active'));
            // Add active to clicked card
            this.classList.add('active');
            
            const bank = this.dataset.bank;
            showBankDetails(bank);
            document.getElementById('uploadSection').classList.remove('hidden');
        });
    });

    // Show bank details based on selection
    function showBankDetails(bank) {
        const details = {
            'alahli': {
                name: 'Patriot Exchange Saudi',
                iban: 'SA03 8000 0000 6080 1016 7519',
                account: '860810167519'
            },
            'rajhi': {
                name: 'Patriot Exchange Insurance',
                iban: 'SA03 8000 0000 6080 1016 7520', 
                account: '860810167520'
            },
            'inma': {
                name: 'Patriot Exchange Education',
                iban: 'SA03 8000 0000 6080 1016 7521',
                account: '860810167521'
            }
        };
        
        const bankData = details[bank];
        document.getElementById('account-name').textContent = bankData.name;
        document.getElementById('iban-number').textContent = bankData.iban;
        document.getElementById('account-number').textContent = bankData.account;
        document.getElementById('transfer-amount').textContent = calculateTotalAmount();
        document.getElementById('payment-amount').textContent = calculateTotalAmount();
        
        document.getElementById('bankDetails').classList.remove('hidden');
    }

    // File upload functionality
    document.getElementById('uploadArea').addEventListener('click', function() {
        document.getElementById('transfer-proof').click();
    });

    document.getElementById('transfer-proof').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            showFilePreview(file);
        }
    });

    function showFilePreview(file) {
        const preview = document.getElementById('filePreview');
        preview.innerHTML = `
            <div class="file-info">
                <i class="fas fa-file-invoice"></i>
                <div class="file-details">
                    <div class="file-name">${file.name}</div>
                    <div class="file-size">${(file.size / 1024 / 1024).toFixed(2)} MB</div>
                </div>
                <button class="remove-file" onclick="removeFile()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        preview.classList.remove('hidden');
    }

    function removeFile() {
        document.getElementById('transfer-proof').value = '';
        document.getElementById('filePreview').classList.add('hidden');
    }

    // Copy to clipboard functionality
    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const target = this.dataset.copy;
            const text = document.getElementById(target).textContent;
            navigator.clipboard.writeText(text).then(() => {
                showNotification('Copied to clipboard!', 'success');
            });
        });
    });

    // زر معالجة الدفع
    document.getElementById('processPayment').addEventListener('click', function() {
        const selectedBank = document.querySelector('.bank-card.active');
        const hasFile = document.getElementById('transfer-proof').files.length > 0;
        
        if (!selectedBank) {
            showNotification('Please select a bank', 'error');
            return;
        }
        
        if (!hasFile) {
            showNotification('Please upload transfer proof', 'error');
            return;
        }
        
        processBankTransferSaudi(selectedBank.dataset.bank);
    });

    function processBankTransferSaudi(bank) {
        const paymentBtn = document.getElementById('processPayment');
        const originalText = paymentBtn.innerHTML;
        
        paymentBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verifying Transfer...';
        paymentBtn.disabled = true;

        // محاكاة التحقق من التحويل البنكي
        setTimeout(() => {
            const referenceNumber = 'PE' + Date.now().toString().slice(-8);
            const transferDetails = {
                bank: bank,
                reference: referenceNumber,
                amount: calculateTotalAmount(),
                timestamp: new Date().toISOString()
            };
            
            processSuccessfulPayment(transferDetails, 'saudi_bank');
            
            paymentBtn.innerHTML = originalText;
            paymentBtn.disabled = false;
        }, 2000);
    }

    // التحقق من صحة النموذج الرئيسي
    function validateForm() {
        const requiredFields = [
            'email', 'full-name', 'birth-date', 'destination', 
            'start-date', 'end-date', 'adventure-sports', 'additional-coverage'
        ];

        let isValid = true;

        requiredFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (!field.value.trim()) {
                markFieldInvalid(field);
                isValid = false;
            } else {
                markFieldValid(field);
            }
        });

        // تحقق إضافي من التواريخ
        if (startDateInput.value && endDateInput.value) {
            const startDate = new Date(startDateInput.value);
            const endDate = new Date(endDateInput.value);
            
            if (endDate <= startDate) {
                showError('End date must be after start date');
                isValid = false;
            }
            
            const diffMonths = (endDate.getFullYear() - startDate.getFullYear()) * 12 + 
                              (endDate.getMonth() - startDate.getMonth());
            
            if (diffMonths > 12) {
                showError('Coverage period cannot exceed 12 months');
                isValid = false;
            }
        }

        if (!isValid) {
            showError('Please fill all required fields correctly');
        }

        return isValid;
    }

    // التنقل بين الصفحات
    function navigateToCheckout() {
        document.getElementById('mainForm').style.display = 'none';
        document.getElementById('checkoutPage').style.display = 'block';
        
        // تحديث شريط التقدم
        document.querySelector('.progress-fill').style.width = '100%';
        
        // تحديث المبلغ في صفحة الدفع
        document.getElementById('payment-amount').textContent = calculateTotalAmount();
        
        // إضافة أنيميشن للصفحة الجديدة
        document.getElementById('checkoutPage').style.animation = 'fadeIn 0.5s ease-in';
    }

    function navigateToForm() {
        document.getElementById('checkoutPage').style.display = 'none';
        document.getElementById('mainForm').style.display = 'block';
        
        // إضافة أنيميشن للصفحة الجديدة
        document.getElementById('mainForm').style.animation = 'fadeIn 0.5s ease-in';
    }

    // محاكاة الانتقال للصفحات الأخرى
    function simulatePageTransition(pageName) {
        showLoadingAnimation();
        
        setTimeout(() => {
            showInfo(`Navigating to ${pageName} page...`);
        }, 1000);
    }

    // معالجة الدفع الناجح
    function processSuccessfulPayment(paymentData, method) {
        const policyNumber = generateRealPolicyNumber();
        
        // إرسال إيميل تأكيد (محاكاة)
        sendConfirmationEmail(policyNumber, paymentData, method);
        
        showRealSuccessMessage(policyNumber, paymentData, method);
    }

    // إنشاء رقم بوليصة حقيقي
    function generateRealPolicyNumber() {
        const timestamp = Date.now().toString().slice(-8);
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `PE${timestamp}${random}`;
    }

    // إرسال إيميل التأكيد (محاكاة)
    async function sendConfirmationEmail(policyNumber, paymentData, method) {
        // في التطبيق الحقيقي، هنا سيتم الاتصال بالخادم
        console.log('Sending confirmation email:', {
            policyNumber,
            paymentData,
            method,
            studentEmail: document.getElementById('email').value
        });
    }

    // رسالة النجاح الحقيقية
    function showRealSuccessMessage(policyNumber, paymentData, method) {
        const bankNames = {
            'alahli': 'Al Ahli Bank',
            'rajhi': 'Al Rajhi Bank', 
            'inma': 'Alinma Bank'
        };
        
        const successHTML = `
            <div class="success-message">
                <div class="success-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h3>Payment Successful!</h3>
                <p>Your insurance plan has been activated successfully.</p>
                
                <div class="success-details">
                    <p><strong>Policy Number:</strong> ${policyNumber}</p>
                    <p><strong>Bank:</strong> ${bankNames[paymentData.bank]}</p>
                    <p><strong>Reference Number:</strong> ${paymentData.reference}</p>
                    <p><strong>Amount Paid:</strong> $${paymentData.amount}</p>
                    <p><strong>Coverage Start:</strong> ${document.getElementById('start-date').value}</p>
                </div>
                
                <div class="success-actions">
                    <button class="success-btn" onclick="downloadPolicyDocument('${policyNumber}')">
                        <i class="fas fa-download"></i>
                        Download Policy Document
                    </button>
                    <button class="success-btn secondary" onclick="closeSuccessMessage()">
                        Back to Dashboard
                    </button>
                </div>
            </div>
            <div class="success-overlay"></div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', successHTML);
        
        setTimeout(() => {
            document.querySelector('.success-message').classList.add('show');
            document.querySelector('.success-overlay').classList.add('show');
        }, 100);
    }

    // وظائف المساعدة
    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function calculateTotalAmount() {
        // حساب المبلغ بناء على الخيارات
        let amount = 1250; // السعر الأساسي
        
        // يمكن إضافة حسابات إضافية هنا بناء على الخيارات
        const adventureSports = document.getElementById('adventure-sports');
        if (adventureSports.value === 'premium') {
            amount += 200;
        }
        
        const additionalCoverage = document.getElementById('additional-coverage');
        if (additionalCoverage.value === 'baggage') {
            amount += 100;
        } else if (additionalCoverage.value === 'legal') {
            amount += 150;
        }
        
        return amount;
    }

    function updateCoveragePeriod(startDate, endDate) {
        const diffMonths = (endDate.getFullYear() - startDate.getFullYear()) * 12 + 
                          (endDate.getMonth() - startDate.getMonth());
        document.getElementById('summary-period').textContent = `${diffMonths} Months`;
    }

    function markFieldInvalid(field) {
        field.style.borderColor = 'var(--error)';
        field.style.boxShadow = '0 0 0 2px rgba(231, 76, 60, 0.2)';
    }

    function markFieldValid(field) {
        field.style.borderColor = 'var(--success)';
        field.style.boxShadow = '0 0 0 2px rgba(39, 174, 96, 0.2)';
    }

    function showError(message) {
        showNotification(message, 'error');
    }

    function showInfo(message) {
        showNotification(message, 'info');
    }

    function showSuccess(message) {
        showNotification(message, 'success');
    }

    function showNotification(message, type) {
        // إزالة أي إشعارات موجودة
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">&times;</button>
        `;
        
        document.body.appendChild(notification);
        
        // إضافة أنيميشن
        setTimeout(() => notification.classList.add('show'), 100);
        
        // زر الإغلاق
        notification.querySelector('.notification-close').addEventListener('click', function() {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        });
        
        // إزالة تلقائية بعد 5 ثوان
        setTimeout(() => {
            if (notification.parentElement) {
                notification.classList.remove('show');
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }

    function getNotificationIcon(type) {
        const icons = {
            'error': 'exclamation-circle',
            'success': 'check-circle',
            'info': 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    function showLoadingAnimation() {
        const loading = document.createElement('div');
        loading.className = 'loading-overlay';
        loading.innerHTML = `
            <div class="loading-spinner">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Processing your request...</p>
            </div>
        `;
        
        document.body.appendChild(loading);
        
        setTimeout(() => {
            loading.remove();
        }, 1500);
    }

    // إغلاق رسالة النجاح
    window.closeSuccessMessage = function() {
        const successMessage = document.querySelector('.success-message');
        const successOverlay = document.querySelector('.success-overlay');
        
        if (successMessage) {
            successMessage.classList.remove('show');
            successOverlay.classList.remove('show');
            
            setTimeout(() => {
                successMessage.remove();
                successOverlay.remove();
                navigateToForm();
            }, 300);
        }
    };

    // تحميل المستند (محاكاة)
    window.downloadPolicyDocument = function(policyNumber) {
        showNotification('Policy document download started', 'success');
        // في التطبيق الحقيقي، هنا سيتم تحميل المستند
    };

    // إضافة أنيميشن لشريط التقدم
    function animateProgressBar() {
        const progressFill = document.querySelector('.progress-fill');
        let width = 30;
        const interval = setInterval(() => {
            if (width >= 80) {
                clearInterval(interval);
            } else {
                width += Math.random() * 5;
                progressFill.style.width = Math.min(width, 80) + '%';
            }
        }, 200);
    }

    // بدء أنيميشن شريط التقدم بعد تحميل الصفحة
    setTimeout(animateProgressBar, 1000);

    // فتح الدردشة
    window.openChat = function() {
        showInfo('Chat service will open in a new window');
        // محاكاة فتح نافذة الدردشة
        setTimeout(() => {
            window.open('https://patriotexchange.com/chat', '_blank');
        }, 1000);
    };
});

// إضافة أنيميشن CSS ديناميكي
const dynamicStyles = `
@keyframes slideDown {
    from {
        opacity: 0;
        transform: translateY(-10px);
        max-height: 0;
    }
    to {
        opacity: 1;
        transform: translateY(0);
        max-height: 200px;
    }
}

@keyframes slideUp {
    from {
        opacity: 1;
        transform: translateY(0);
        max-height: 200px;
    }
    to {
        opacity: 0;
        transform: translateY(-10px);
        max-height: 0;
    }
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(20px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.notification {
    position: fixed;
    top: 20px;
    right: 20px;
    background: var(--card-bg);
    border: 1px solid var(--border-dark);
    border-radius: 8px;
    padding: 15px 20px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.3);
    z-index: 10000;
    transform: translateX(400px);
    transition: transform 0.3s ease;
    max-width: 400px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
}

.notification.show {
    transform: translateX(0);
}

.notification.error {
    border-left: 4px solid var(--error);
}

.notification.success {
    border-left: 4px solid var(--success);
}

.notification.info {
    border-left: 4px solid var(--accent-blue);
}

.notification-content {
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 1;
}

.notification-close {
    background: none;
    border: none;
    color: var(--text-muted);
    cursor: pointer;
    font-size: 1.2rem;
    padding: 0;
    width: 25px;
    height: 25px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.notification-close:hover {
    color: var(--text-light);
}

.loading-overlay {
    position
