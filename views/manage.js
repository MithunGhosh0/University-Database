function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderManage({ table, columns, data, error }) {
  const safeTable = escapeHtml(table);
  const tableLabel = escapeHtml(table.replace("_", " "));
  const headerCells = columns.map((col) => `<th>${escapeHtml(col)}</th>`).join("");
  const recordRows = data.length === 0
    ? `<tr><td colspan="${columns.length}" class="text-center">No records found.</td></tr>`
    : data.map((row) => `
        <tr>
          ${columns.map((col) => `<td>${escapeHtml(row[col])}</td>`).join("")}
        </tr>`).join("");
  const formFields = columns.map((col) => `
    <div class="mb-3">
      <label class="form-label fw-bold">${escapeHtml(col)}</label>
      <input type="text" name="${escapeHtml(col)}" class="form-control" required>
    </div>`).join("");
  const errorAlert = error
    ? `<div class="alert alert-danger">${escapeHtml(error)}</div>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Manage ${safeTable} - University DB</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="/styles.css">
</head>
<body>
    <nav class="navbar navbar-dark bg-dark mb-4">
        <div class="container">
            <a class="navbar-brand" href="/">University Database</a>
            <span class="navbar-text text-capitalize">
                Managing: ${safeTable}
            </span>
        </div>
    </nav>

    <div class="container">
        <div class="d-flex justify-content-between align-items-center mb-4">
            <h2 class="text-capitalize">${tableLabel} Records</h2>
            <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#addModal">
                Add New Record
            </button>
        </div>

        ${errorAlert}

        <div class="card shadow-sm mb-4">
            <div class="card-body">
                <form action="/search/${safeTable}" method="POST" class="d-flex mb-3">
                    <input type="text" name="search" class="form-control me-2" placeholder="Search across all columns..." required>
                    <button type="submit" class="btn btn-outline-success">Search</button>
                    <a href="/manage/${safeTable}" class="btn btn-outline-secondary ms-2">Reset</a>
                </form>

                <div class="table-responsive">
                    <table class="table table-hover table-striped">
                        <thead class="table-dark">
                            <tr>${headerCells}</tr>
                        </thead>
                        <tbody>
                            ${recordRows}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <div class="modal fade" id="addModal" tabindex="-1">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title text-capitalize">Add ${safeTable}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <form action="/manage/${safeTable}" method="POST">
                    <div class="modal-body">
                        ${formFields}
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        <button type="submit" class="btn btn-primary">Save Record</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>`;
}

module.exports = renderManage;
