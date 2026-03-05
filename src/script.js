document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('categorySearch');
    const scheduleContainer = document.getElementById('schedule-container');

    searchInput.addEventListener('input', (event) => {
        const searchTerm = event.target.value.toLowerCase().trim();
        const talkCards = scheduleContainer.querySelectorAll('.talk-card');

        talkCards.forEach(card => {
            const categoriesElement = card.querySelector('.category');
            if (categoriesElement) {
                const categories = categoriesElement.textContent.toLowerCase();
                if (categories.includes(searchTerm) || searchTerm === '') {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            }
        });
    });
});
