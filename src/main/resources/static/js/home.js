
const API = '/api/v1/hall-bookings';

const $ = id => document.getElementById(id);

const form = $('bookingForm');
const tableBody = $('bookingTableBody');

let allBookings = [];
let editingId = null;

// Check essential HTML elements
if (!form || !tableBody) {
    console.error('Booking form or booking table not found in index.html');
} else {

    // Alert area
    const alertBox = document.createElement('div');
    alertBox.className = 'alert d-none';
    form.parentElement.insertBefore(alertBox, form);

    function showAlert(message, type = 'success') {
        alertBox.className = `alert alert-${type}`;
        alertBox.textContent = message;
    }

    async function api(url, options = {}) {
        const response = await fetch(url, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        });

        const data = response.status === 204
            ? null
            : await response.json().catch(() => null);

        if (!response.ok) {
            throw new Error(
                data?.message || `Server error: ${response.status}`
            );
        }

        return data;
    }

    function escapeHTML(value) {
        return String(value ?? '').replace(/[&<>"']/g, char => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[char]);
    }

    function renderBookings(bookings) {
        allBookings = Array.isArray(bookings) ? bookings : [];

        if ($('totalBookings')) {
            $('totalBookings').textContent = allBookings.length;
        }

        if ($('confirmedBookings')) {
            $('confirmedBookings').textContent =
                allBookings.filter(b => b.bookingStatus === 'CONFIRMED').length;
        }

        if ($('pendingBookings')) {
            $('pendingBookings').textContent =
                allBookings.filter(b => b.bookingStatus === 'PENDING').length;
        }

        const search = $('bookingSearch')?.value.trim().toLowerCase() || '';

        const filtered = allBookings.filter(b =>
            !search ||
            String(b.customerName || '').toLowerCase().includes(search) ||
            String(b.hallName || '').toLowerCase().includes(search)
        );

        if ($('recordCount')) {
            $('recordCount').textContent = `${filtered.length} records`;
        }

        tableBody.innerHTML = filtered.length
            ? filtered.map(b => `
                <tr>
                    <td>${escapeHTML(b.bookingId)}</td>
                    <td>${escapeHTML(b.customerName)}</td>
                    <td>${escapeHTML(b.hallName)}</td>
                    <td>${escapeHTML(b.eventDate)}</td>
                    <td>${escapeHTML(b.hallCapacity)}</td>
                    <td>₹${Number(b.rentAmount || 0).toLocaleString('en-IN')}</td>
                    <td>${escapeHTML(b.bookingStatus)}</td>
                    <td>
                        <button type="button"
                            class="btn btn-sm btn-outline-secondary"
                            data-edit="${escapeHTML(b.bookingId)}">Edit</button>

                        <button type="button"
                            class="btn btn-sm btn-outline-danger"
                            data-delete="${escapeHTML(b.bookingId)}">Delete</button>
                    </td>
                </tr>
            `).join('')
            : '<tr><td colspan="8" class="text-center">No bookings found.</td></tr>';
    }

    async function loadBookings() {
        try {
            const data = await api(API);
            renderBookings(data);
        } catch (error) {
            showAlert(error.message, 'danger');
        }
    }

    // Add or update booking
    form.addEventListener('submit', async event => {
        event.preventDefault();

        const payload = {
            customerName: $('customerName').value.trim(),
            hallName: $('hallName').value.trim(),
            eventDate: $('eventDate').value,
            hallCapacity: Number($('hallCapacity').value),
            rentAmount: Number($('rentAmount').value),
            bookingStatus: $('formBookingStatus').value
        };

        if (
            !payload.customerName ||
            !payload.hallName ||
            !payload.eventDate ||
            !payload.hallCapacity ||
            payload.rentAmount <= 0
        ) {
            showAlert('Please fill in all required booking fields.', 'warning');
            return;
        }

        try {
            const id = editingId;

            await api(id ? `${API}/${id}` : API, {
                method: id ? 'PUT' : 'POST',
                body: JSON.stringify(payload)
            });

            showAlert(id ? 'Booking updated!' : 'Booking added successfully!');

            form.reset();
            editingId = null;

            if ($('formBookingStatus')) {
                $('formBookingStatus').value = 'PENDING';
            }

            await loadBookings();

        } catch (error) {
            showAlert(error.message, 'danger');
            console.error('Booking submission error:', error);
        }
    });

    // Edit and delete
    tableBody.addEventListener('click', async event => {
        const button = event.target.closest('button');

        if (!button) return;

        const editId = button.dataset.edit;
        const deleteId = button.dataset.delete;

        if (editId) {
            try {
                const b = await api(`${API}/${editId}`);

                editingId = b.bookingId;

                $('customerName').value = b.customerName;
                $('hallName').value = b.hallName;
                $('eventDate').value = b.eventDate;
                $('hallCapacity').value = b.hallCapacity;
                $('rentAmount').value = b.rentAmount;
                $('formBookingStatus').value = b.bookingStatus;

                form.scrollIntoView({ behavior: 'smooth' });

            } catch (error) {
                showAlert(error.message, 'danger');
            }
        }

        if (deleteId && confirm('Are you sure you want to delete this booking?')) {
            try {
                await api(`${API}/${deleteId}`, { method: 'DELETE' });
                showAlert('Booking deleted successfully!');
                await loadBookings();
            } catch (error) {
                showAlert(error.message, 'danger');
            }
        }
    });

    // Search
    if ($('bookingSearch')) {
        $('bookingSearch').addEventListener('input', () => {
            renderBookings(allBookings);
        });
    }

    // Initial load
    loadBookings();
}
