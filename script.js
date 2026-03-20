// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all components
    initNavigation();
    initSearch();
    initFilters();
    initViewToggle();
    initCalculator();
    initScrollEffects();
    
    console.log('🚀 MedGuide TN initialized successfully');
});

// Navigation and Smooth Scrolling
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');
    
    // Add click handlers for navigation
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            scrollToSection(targetId);
            
            // Update active nav link
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // Update active nav on scroll
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            const sectionHeight = section.offsetHeight;
            if (window.pageYOffset >= sectionTop && window.pageYOffset < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

// Global scroll function
function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        const offsetTop = element.offsetTop - 80; // Account for fixed navbar
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
    }
}

// Search functionality
function initSearch() {
    const searchBar = document.getElementById('searchBar');
    const table = document.getElementById('medTable');
    const tableBody = table.querySelector('tbody');
    const allRows = Array.from(tableBody.querySelectorAll('tr'));
    
    let searchTimeout;
    
    searchBar.addEventListener('input', function(e) {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            performSearch(e.target.value);
            // Auto-scroll to guide section when search is performed
            if (e.target.value.trim() !== '') {
                setTimeout(() => {
                    scrollToSection('guide');
                }, 100);
            }
        }, 300);
    });
    
    function performSearch(searchTerm) {
        const term = searchTerm.toLowerCase().trim();
        
        if (term === '') {
            allRows.forEach(row => row.classList.remove('hidden'));
            removeNoResultsMessage();
            updateCardsView();
            return;
        }
        
        let visibleCount = 0;
        
        allRows.forEach(row => {
            const cells = row.querySelectorAll('td');
            let rowText = '';
            
            cells.forEach(cell => {
                rowText += cell.textContent.toLowerCase() + ' ';
            });
            
            if (rowText.includes(term)) {
                row.classList.remove('hidden');
                visibleCount++;
            } else {
                row.classList.add('hidden');
            }
        });
        
        if (visibleCount === 0) {
            showNoResultsMessage(searchTerm);
        } else {
            removeNoResultsMessage();
            // Show results count
            showResultsCount(visibleCount, searchTerm);
        }
        
        updateCardsView();
    }
    
    function showNoResultsMessage(searchTerm) {
        removeNoResultsMessage();
        
        const noResultsRow = document.createElement('tr');
        noResultsRow.className = 'no-results-row';
        const noResultsCell = document.createElement('td');
        noResultsCell.setAttribute('colspan', '9');
        noResultsCell.style.cssText = 'text-align: center; padding: 3rem; color: #718096; font-style: italic;';
        
        const iconDiv = document.createElement('div');
        iconDiv.style.cssText = 'font-size: 3rem; margin-bottom: 1rem;';
        iconDiv.textContent = '🔍';
        
        const messageDiv = document.createElement('div');
        messageDiv.textContent = `Aucun médicament trouvé pour "${searchTerm}"`;
        
        const smallDiv = document.createElement('small');
        smallDiv.textContent = 'Essayez avec un autre terme de recherche';
        
        noResultsCell.appendChild(iconDiv);
        noResultsCell.appendChild(messageDiv);
        noResultsCell.appendChild(document.createElement('br'));
        noResultsCell.appendChild(smallDiv);
        
        noResultsRow.appendChild(noResultsCell);
        tableBody.appendChild(noResultsRow);
    }
    
    function removeNoResultsMessage() {
        const existingMessage = tableBody.querySelector('.no-results-row');
        if (existingMessage) {
            existingMessage.remove();
        }
    }
    
    function showResultsCount(count, searchTerm) {
        // Add a temporary message showing search results
        const searchNotification = document.createElement('div');
        searchNotification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
            color: white;
            padding: 12px 20px;
            border-radius: 25px;
            font-weight: 600;
            z-index: 1000;
            box-shadow: 0 4px 20px rgba(79, 172, 254, 0.3);
            animation: slideIn 0.3s ease;
        `;
        searchNotification.textContent = `🔍 ${count} médicament${count > 1 ? 's' : ''} trouvé${count > 1 ? 's' : ''} pour "${searchTerm}"`;
        
        document.body.appendChild(searchNotification);
        
        setTimeout(() => {
            searchNotification.remove();
        }, 3000);
    }
    
    function showSearchTips() {
        const tips = document.createElement('div');
        tips.style.cssText = `
            position: fixed;
            top: 80px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(255, 255, 255, 0.95);
            border: 2px solid var(--primary-color);
            color: var(--text-primary);
            padding: 15px 20px;
            border-radius: 12px;
            font-weight: 500;
            z-index: 1000;
            box-shadow: 0 8px 25px rgba(0,0,0,0.15);
            animation: slideIn 0.3s ease;
            max-width: 400px;
            text-align: center;
        `;
        tips.innerHTML = `
            💡 <strong>Tapez le nom d'un médicament:</strong><br>
            <small>Ex: Doliprane, Clamoxyl, Mopral, Amlor...</small>
        `;
        
        document.body.appendChild(tips);
        
        setTimeout(() => {
            tips.remove();
        }, 4000);
    }
    
    // Add placeholder guidance for search
    searchBar.addEventListener('focus', function() {
        if (!this.value) {
            showSearchTips();
        }
    });
    
    // Keyboard shortcuts
    searchBar.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            searchBar.value = '';
            performSearch('');
            searchBar.blur();
        }
    });
    
    document.addEventListener('keydown', function(e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            searchBar.focus();
        }
    });
}

// Filter functionality
function initFilters() {
    const filterTabs = document.querySelectorAll('.filter-tab');
    const tableRows = document.querySelectorAll('#medTable tbody tr');
    
    filterTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const filter = this.dataset.filter;
            
            // Update active tab
            filterTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // Filter rows
            tableRows.forEach(row => {
                if (filter === 'all') {
                    row.classList.remove('filter-hidden');
                } else if (filter === 'dysphagie') {
                    // Special dysphagie filter - show medicines suitable for dysphagia
                    const dysphagieText = row.textContent.toLowerCase();
                    if (dysphagieText.includes('dysphagie:') || 
                        dysphagieText.includes('parfait') || 
                        dysphagieText.includes('idéal') ||
                        dysphagieText.includes('excellent') ||
                        dysphagieText.includes('suspension') ||
                        dysphagieText.includes('gouttes') ||
                        dysphagieText.includes('orodispersible') ||
                        dysphagieText.includes('liquide') ||
                        dysphagieText.includes('poudre')) {
                        row.classList.remove('filter-hidden');
                    } else {
                        row.classList.add('filter-hidden');
                    }
                } else if (row.dataset.category === filter) {
                    row.classList.remove('filter-hidden');
                } else {
                    row.classList.add('filter-hidden');
                }
            });
            
            updateCardsView();
            
            // Show special message for dysphagie filter
            if (filter === 'dysphagie') {
                showDysphagieFilterMessage();
            }
        });
    });
    
    function showDysphagieFilterMessage() {
        const message = document.createElement('div');
        message.style.cssText = `
            position: fixed;
            top: 100px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
            color: white;
            padding: 15px 25px;
            border-radius: 20px;
            font-weight: 600;
            z-index: 1000;
            box-shadow: 0 8px 25px rgba(67, 233, 123, 0.3);
            animation: slideIn 0.3s ease;
            text-align: center;
        `;
        message.innerHTML = `🥤 Médicaments adaptés aux patients avec troubles de déglutition`;
        
        document.body.appendChild(message);
        
        setTimeout(() => {
            message.remove();
        }, 4000);
    }
}

// View toggle functionality
function initViewToggle() {
    const viewBtns = document.querySelectorAll('.view-btn');
    const tableView = document.querySelector('.table-wrap');
    const cardsView = document.getElementById('cardsView');
    
    viewBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const view = this.dataset.view;
            
            // Update active button
            viewBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Toggle views
            if (view === 'table') {
                tableView.classList.remove('hidden');
                cardsView.classList.add('hidden');
            } else {
                tableView.classList.add('hidden');
                cardsView.classList.remove('hidden');
                updateCardsView();
            }
        });
    });
    
    // Generate cards view initially
    generateCardsView();
}

function generateCardsView() {
    const cardsView = document.getElementById('cardsView');
    const tableRows = document.querySelectorAll('#medTable tbody tr');
    
    cardsView.innerHTML = '';
    
    tableRows.forEach(row => {
        const cells = row.querySelectorAll('td');
        if (cells.length === 0) return;
        
        const card = document.createElement('div');
        card.className = 'med-info-card';
        card.dataset.category = row.dataset.category;
        
        const name = cells[0].textContent;
        const dci = cells[1].textContent;
        const form = cells[2].textContent;
        const secable = cells[3].textContent;
        const gelule = cells[4].textContent;
        const triturable = cells[5].textContent;
        const dissolvable = cells[6].textContent;
        const aliments = cells[7].textContent;
        const geriatrie = cells[8].textContent;
        
        card.innerHTML = `
            <h3>${name}</h3>
            <div class="dci">${dci}</div>
            <div class="med-properties">
                <div class="property">
                    <span class="property-label">Forme:</span>
                    <span>${form}</span>
                </div>
                <div class="property">
                    <span class="property-label">Sécable:</span>
                    <span>${secable}</span>
                </div>
                <div class="property">
                    <span class="property-label">Gélule ouvrable:</span>
                    <span>${gelule}</span>
                </div>
                <div class="property">
                    <span class="property-label">Triturable:</span>
                    <span>${triturable}</span>
                </div>
            </div>
            <div style="margin-bottom: 1rem;">
                <strong>Dissolvable:</strong> ${dissolvable}
            </div>
            <div style="margin-bottom: 1rem;">
                <strong>Aliments compatibles:</strong> ${aliments}
            </div>
            <div style="font-size: 0.875rem; color: #4a5568;">
                <strong>Gériatrie/Réa:</strong> ${geriatrie}
            </div>
        `;
        
        cardsView.appendChild(card);
    });
}

function updateCardsView() {
    const cards = document.querySelectorAll('.med-info-card');
    const tableRows = document.querySelectorAll('#medTable tbody tr');
    
    cards.forEach((card, index) => {
        const correspondingRow = tableRows[index];
        if (correspondingRow) {
            const isHidden = correspondingRow.classList.contains('hidden') || 
                           correspondingRow.classList.contains('filter-hidden');
            
            if (isHidden) {
                card.classList.add('hidden');
            } else {
                card.classList.remove('hidden');
            }
        }
    });
}

// Dose Calculator
function initCalculator() {
    const calculateBtn = document.getElementById('calculateBtn');
    const medSelect = document.getElementById('medSelect');
    const weightInput = document.getElementById('weight');
    const ageInput = document.getElementById('age');
    const populationInputs = document.querySelectorAll('input[name="population"]');
    const doseResult = document.getElementById('doseResult');
    
    calculateBtn.addEventListener('click', calculateDose);
    
    function calculateDose() {
        const medication = medSelect.value;
        const weight = parseFloat(weightInput.value);
        const age = parseFloat(ageInput.value);
        const population = document.querySelector('input[name="population"]:checked').value;
        
        if (!medication || !weight || !age) {
            showResult('⚠️', 'Veuillez remplir tous les champs', 'warning');
            return;
        }
        
        let result = calculateMedicationDose(medication, weight, age, population);
        showResult(result.icon, result.text, result.type);
    }
    
    function calculateMedicationDose(medication, weight, age, population) {
        const calculations = {
            paracetamol: {
                adult: {
                    dosePerKg: 0,
                    singleDose: weight >= 50 ? 1000 : 500,
                    maxDaily: weight >= 50 ? 4000 : 3000,
                    frequency: 'toutes les 6 heures',
                    dysphagie: 'Peut être écrasé et dissous dans compote ou eau tiède'
                },
                geriatric: {
                    dosePerKg: 0,
                    singleDose: 500,
                    maxDaily: 3000,
                    frequency: 'toutes les 8 heures',
                    dysphagie: 'Écrasement possible - se dissout facilement'
                },
                pediatric: {
                    dosePerKg: 15,
                    singleDose: Math.min(weight * 15, 500),
                    maxDaily: weight * 60,
                    frequency: 'toutes les 6 heures',
                    dysphagie: 'Suspension orale disponible'
                }
            },
            ibuprofen: {
                adult: {
                    dosePerKg: 5,
                    maxDaily: 1200,
                    frequency: 'toutes les 8 heures',
                    dysphagie: 'Peut être écrasé si nécessaire'
                },
                geriatric: {
                    dosePerKg: 3,
                    maxDaily: 800,
                    frequency: 'toutes les 12 heures',
                    dysphagie: 'ATTENTION: surveiller fonction rénale si écrasé'
                },
                pediatric: {
                    dosePerKg: 10,
                    maxDaily: weight * 30,
                    frequency: 'toutes les 8 heures',
                    dysphagie: 'Suspension orale recommandée'
                }
            },
            amoxicillin: {
                adult: {
                    dosePerKg: 25,
                    maxDaily: 3000,
                    frequency: 'toutes les 8 heures',
                    dysphagie: 'Utiliser suspension orale ou ouvrir gélule'
                },
                geriatric: {
                    dosePerKg: 20,
                    maxDaily: 2000,
                    frequency: 'toutes les 12 heures',
                    dysphagie: 'Suspension orale IDÉALE pour dysphagie'
                },
                pediatric: {
                    dosePerKg: 50,
                    maxDaily: weight * 100,
                    frequency: 'toutes les 8 heures',
                    dysphagie: 'Suspension orale disponible'
                }
            },
            tramadol: {
                adult: {
                    dosePerKg: 1.5,
                    maxDaily: 400,
                    frequency: 'toutes les 6 heures',
                    dysphagie: 'PARFAIT: Gouttes buvables 100mg/ml disponibles'
                },
                geriatric: {
                    dosePerKg: 1,
                    maxDaily: 300,
                    frequency: 'toutes les 8 heures',
                    dysphagie: 'IDÉAL: 20 gouttes = 50mg, pipette graduée incluse'
                },
                pediatric: {
                    dosePerKg: 2,
                    maxDaily: weight * 8,
                    frequency: 'toutes les 6 heures',
                    dysphagie: 'Gouttes buvables - dosage précis avec seringue'
                }
            },
            atenolol: {
                adult: {
                    dosePerKg: 1,
                    maxDaily: 100,
                    frequency: 'toutes les 12-24 heures',
                    dysphagie: 'Écrasable - mélanger dans compote'
                },
                geriatric: {
                    dosePerKg: 0.5,
                    maxDaily: 50,
                    frequency: 'toutes les 24 heures',
                    dysphagie: 'EXCELLENT pour dysphagie - se dissout bien'
                },
                pediatric: {
                    dosePerKg: 1,
                    maxDaily: weight * 2,
                    frequency: 'toutes les 12 heures',
                    dysphagie: 'Peut être écrasé avec surveillance cardiaque'
                }
            },
            metformin: {
                adult: {
                    dosePerKg: 10,
                    maxDaily: 2000,
                    frequency: 'toutes les 12 heures avec repas',
                    dysphagie: 'Forme normale écrasable - sirop disponible'
                },
                geriatric: {
                    dosePerKg: 8,
                    maxDaily: 1500,
                    frequency: 'toutes les 12 heures avec repas',
                    dysphagie: 'Préférer sirop ou forme écrasable normale'
                },
                pediatric: {
                    dosePerKg: 15,
                    maxDaily: weight * 25,
                    frequency: 'toutes les 12 heures',
                    dysphagie: 'Suspension orale disponible sur ordonnance'
                }
            },
            donepezil: {
                adult: {
                    dosePerKg: 0.15,
                    maxDaily: 10,
                    frequency: 'toutes les 24 heures le soir',
                    dysphagie: 'PARFAIT: Forme orodispersible disponible'
                },
                geriatric: {
                    dosePerKg: 0.1,
                    maxDaily: 10,
                    frequency: 'toutes les 24 heures le soir',
                    dysphagie: 'IDÉAL: fond sur langue sans eau en 10 secondes'
                },
                pediatric: {
                    dosePerKg: 0,
                    maxDaily: 0,
                    frequency: 'non indiqué',
                    dysphagie: 'Non utilisé en pédiatrie'
                }
            }
        };
        
        const calc = calculations[medication][population];
        const singleDose = calc.dosePerKg > 0 ? Math.round(calc.dosePerKg * weight) : calc.singleDose;
        const dailyDose = Math.min(singleDose * (population === 'geriatric' ? 2 : 3), calc.maxDaily);
        
        let warnings = [];
        
        if (population === 'geriatric' && age < 65) {
            warnings.push('⚠️ Patient < 65 ans mais paramètre gériatrique sélectionné');
        }
        
        if (singleDose * 3 > calc.maxDaily) {
            warnings.push('⚠️ Dose réduite car limite quotidienne atteinte');
        }
        
        const medNames = {
            paracetamol: 'Doliprane (Paracétamol)',
            ibuprofen: 'Nurofen (Ibuprofène)',
            amoxicillin: 'Clamoxyl (Amoxicilline)',
            tramadol: 'Tramadol (Opioïde)',
            atenolol: 'Tenormine (Aténolol)',
            metformin: 'Stagid (Metformine)',
            donepezil: 'Aricept (Donépézil)'
        };
        
        let resultText = `
            <strong>${medNames[medication]}</strong><br>
            <div style="margin: 1rem 0; font-size: 1.25rem;">
                💊 <strong>${singleDose} mg</strong> par prise<br>
                📅 <strong>${dailyDose} mg</strong> par jour<br>
                ⏰ ${calc.frequency}
            </div>
            <div style="background: rgba(102,126,234,0.1); padding: 0.75rem; border-radius: 8px; margin: 1rem 0;">
                <strong>🥤 Dysphagie:</strong><br>
                <span style="font-size: 0.9rem;">${calc.dysphagie}</span>
            </div>
        `;
        
        if (warnings.length > 0) {
            resultText += '<div style="background: rgba(255,193,7,0.2); padding: 0.5rem; border-radius: 8px; margin-top: 1rem;">';
            warnings.forEach(warning => {
                resultText += `<div style="font-size: 0.875rem;">${warning}</div>`;
            });
            resultText += '</div>';
        }
        
        resultText += '<div style="font-size: 0.75rem; margin-top: 1rem; opacity: 0.8; background: rgba(255,193,7,0.1); padding: 0.5rem; border-radius: 6px;"><strong>⚠️ IMPORTANT:</strong><br>• Toujours vérifier avec le médecin prescripteur<br>• Doses indicatives uniquement<br>• Adapter selon fonction rénale/hépatique<br>• Surveillance clinique requise</div>';
        
        return {
            icon: '🧮',
            text: resultText,
            type: 'success'
        };
    }
    
    function showResult(icon, text, type) {
        const iconElement = doseResult.querySelector('.result-icon');
        const textElement = doseResult.querySelector('.result-text');
        
        iconElement.textContent = icon;
        textElement.innerHTML = text;
        
        // Add animation
        doseResult.style.transform = 'scale(0.95)';
        setTimeout(() => {
            doseResult.style.transform = 'scale(1)';
        }, 150);
    }
}

// Scroll effects and navbar transparency
function initScrollEffects() {
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 2px 20px rgba(0,0,0,0.1)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = 'none';
        }
    });
    
    // Animate elements on scroll
    const animateOnScroll = () => {
        const elements = document.querySelectorAll('.feature-card, .med-info-card, .emergency-card');
        
        elements.forEach(element => {
            const elementTop = element.getBoundingClientRect().top;
            const elementVisible = 150;
            
            if (elementTop < window.innerHeight - elementVisible) {
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }
        });
    };
    
    // Initial setup for animation
    const animatedElements = document.querySelectorAll('.feature-card, .med-info-card, .emergency-card');
    animatedElements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    });
    
    window.addEventListener('scroll', animateOnScroll);
    animateOnScroll(); // Run once on load
}

// Table sorting functionality
function initTableSorting() {
    const headers = document.querySelectorAll('#medTable th');
    let sortDirection = {};
    
    headers.forEach((header, index) => {
        header.style.cursor = 'pointer';
        header.title = 'Cliquer pour trier';
        
        header.addEventListener('click', function() {
            sortTable(index);
        });
    });
    
    function sortTable(columnIndex) {
        const table = document.getElementById('medTable');
        const tbody = table.querySelector('tbody');
        const rows = Array.from(tbody.querySelectorAll('tr')).filter(row => !row.classList.contains('no-results-row'));
        
        const currentDirection = sortDirection[columnIndex] || 'asc';
        const newDirection = currentDirection === 'asc' ? 'desc' : 'asc';
        sortDirection[columnIndex] = newDirection;
        
        const sortedRows = rows.sort((a, b) => {
            const aText = a.cells[columnIndex].textContent.trim();
            const bText = b.cells[columnIndex].textContent.trim();
            
            if (newDirection === 'asc') {
                return aText.localeCompare(bText, 'fr', { numeric: true });
            } else {
                return bText.localeCompare(aText, 'fr', { numeric: true });
            }
        });
        
        // Clear and re-append sorted rows
        rows.forEach(row => row.remove());
        sortedRows.forEach(row => tbody.appendChild(row));
        
        // Update header indicators
        headers.forEach(h => h.classList.remove('sorted-asc', 'sorted-desc'));
        headers[columnIndex].classList.add(`sorted-${newDirection}`);
        
        // Update cards view
        generateCardsView();
        updateCardsView();
    }
}

// Initialize table sorting
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(initTableSorting, 100);
});

// Add some fun easter eggs
document.addEventListener('keydown', function(e) {
    // Konami code: up up down down left right left right b a
    const konamiCode = [38, 38, 40, 40, 37, 39, 37, 39, 66, 65];
    window.konamiIndex = window.konamiIndex || 0;
    
    if (e.keyCode === konamiCode[window.konamiIndex]) {
        window.konamiIndex++;
        if (window.konamiIndex === konamiCode.length) {
            // Easter egg activated!
            document.body.style.filter = 'hue-rotate(180deg)';
            setTimeout(() => {
                document.body.style.filter = 'none';
                window.konamiIndex = 0;
            }, 3000);
            
            // Show fun message
            const message = document.createElement('div');
            message.innerHTML = '🎉 Code secret activé! MedGuide TN en mode disco! 🎉';
            message.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4);
                color: white;
                padding: 1rem 2rem;
                border-radius: 16px;
                font-weight: bold;
                z-index: 10000;
                animation: bounce 0.5s ease;
            `;
            document.body.appendChild(message);
            
            setTimeout(() => {
                message.remove();
            }, 3000);
        }
    } else {
        window.konamiIndex = 0;
    }
});

// Export functions for global use
window.scrollToSection = scrollToSection;