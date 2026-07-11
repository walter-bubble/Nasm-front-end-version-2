document.addEventListener('DOMContentLoaded', () => {

    renderNav('home');
    renderFooter();

    // Protect service pages
    document.querySelectorAll('.protected-link').forEach(link => {

        link.addEventListener('click', function (e) {

            const token = localStorage.getItem('token');

            if (!token) {

                e.preventDefault();

                alert("Please login first to access this service.");

                window.location.href = "../login/index.html";
            }

        });

    });

});