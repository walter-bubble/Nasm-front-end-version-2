document.addEventListener("DOMContentLoaded", () => {
    renderNav("loans");
    renderFooter();

    loadLoanPackages();
    loadMyLoans();
});

const API = "http://localhost:8080/api";

let selectedLoanPackageId = null;

/* ==============================
   LOAD ALL LOAN PACKAGES
============================== */

async function loadLoanPackages() {

    const container = document.getElementById("loanPackagesContainer");
    const loading = document.getElementById("loadingPackages");

    try {

        const response = await fetch(`${API}/loan-package`);

        if (!response.ok)
            throw new Error("Unable to load packages.");

        const packages = await response.json();

        loading.style.display = "none";
        container.innerHTML = "";

        packages.forEach(pkg => {

            container.innerHTML += `
                <div class="loan-card animate">

                    <div class="loan-card-header">

                        <div>
                            <h3>${pkg.loanName}</h3>
                            <div class="loan-amount">
                                KES ${pkg.amount.toLocaleString()}
                            </div>
                        </div>

                        <span class="badge badge-green">
                            Open
                        </span>

                    </div>

                    <p>${pkg.description}</p>

                    <div class="loan-details">

                        <div class="loan-detail">
                            <span>Interest</span>
                            <strong>${pkg.interestRate}%</strong>
                        </div>

                        <div class="loan-detail">
                            <span>Duration</span>
                            <strong>${pkg.durationMonths} Months</strong>
                        </div>

                        <div class="loan-detail">
                            <span>Penalty</span>
                            <strong>KES ${pkg.monthlyPenalty}</strong>
                        </div>

                    </div>

                    <button
                        class="btn-full"
                        onclick="openApplyModal(${pkg.id},'${pkg.loanName}')">

                        Apply Now
                    </button>

                </div>
            `;
        });

    } catch (error) {

        loading.innerHTML = "Failed to load loan packages.";

        console.error(error);
    }

}
function openApplyModal(id, loanName) {

    selectedLoanPackageId = id;

    document.getElementById("modalTitle").innerText =
        "Apply for " + loanName;

    document.getElementById("loanPurpose").value = "";

    document.getElementById("applyModal").classList.add("show");
}
function closeApplyModal() {

    document.getElementById("applyModal").classList.remove("show");
}
/*SUBMIT APPLICATION */
async function submitLoan() {

    const purpose = document.getElementById("loanPurpose").value.trim();

    if (purpose === "") {

        alert("Please enter the purpose.");

        return;
    }

    const nationalId = localStorage.getItem("nationalId");

    const seasonId = localStorage.getItem("seasonId");

    if (!nationalId || !seasonId) {

        alert("Farmer information not found.");

        return;
    }

    try {

        const response = await fetch(

            `${API}/loans/farmer/${nationalId}/package/${selectedLoanPackageId}/season/${seasonId}`,

            {
                method: "POST"
            }

        );

        if (!response.ok)
            throw new Error("Application failed.");

        alert("Loan application submitted successfully.");

        closeApplyModal();

        loadMyLoans();

    } catch (error) {

        console.error(error);

        alert("Unable to submit application.");
    }

}

/* ==============================
   LOAD MY LOANS
============================== */

async function loadMyLoans() {

    const nationalId = localStorage.getItem("nationalId");

    if (!nationalId)
        return;

    try {

        const response = await fetch(

            `${API}/loans/farmer/${nationalId}`

        );

        if (!response.ok)
            throw new Error();

        const loans = await response.json();

        const tbody = document.getElementById("loanTableBody");

        tbody.innerHTML = "";

        loans.forEach(loan => {

            tbody.innerHTML += `

                <tr>

                    <td>${loan.loanPackage.loanName}</td>

                    <td>KES ${loan.amount.toLocaleString()}</td>

                    <td>${loan.issuedDate.substring(0,10)}</td>

                    <td>${loan.status}</td>

                    <td>${loan.dueDate.substring(0,10)}</td>

                </tr>

            `;

        });

    } catch (error) {

        console.error(error);
    }

}