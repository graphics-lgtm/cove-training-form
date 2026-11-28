const form = document.querySelector('#trainingForm');
const attendees = document.querySelector('#attendees');
const progressBar = document.querySelector('#progressBar');
const progressValue = document.querySelector('#progressValue');
const saveStatus = document.querySelector('#saveStatus');
const formMessage = document.querySelector('#formMessage');
const storageKey = 'cove-management-training-record';
const emailRecipient = 'graphics@cml.com.fj';

const today = new Date().toISOString().split('T')[0];
document.querySelector('[name="trainingDate"]').value = today;
document.querySelector('[name="reviewDate"]').value = today;

function refreshProgress() {
  const required = [...form.querySelectorAll('[required]')];
  const complete = required.filter((field) => field.value.trim()).length;
  const percent = Math.round((complete / required.length) * 100);
  progressBar.style.width = `${percent}%`;
  progressValue.textContent = percent;
}

function saveDraft() {
  const values = {};
  [...form.elements].forEach((element) => {
    if (element.name && !element.name.endsWith('[]')) values[element.name] = element.type === 'checkbox' ? element.checked : element.value;
  });
  values.attendees = [...document.querySelectorAll('[name="attendee[]"]')].map((field, index) => ({ name: field.value, role: document.querySelectorAll('[name="role[]"]')[index]?.value || '', attended: document.querySelectorAll('[name="attended[]"]')[index]?.checked ?? true }));
  localStorage.setItem(storageKey, JSON.stringify(values));
  saveStatus.innerHTML = '<span class="status-dot"></span>Draft saved';
}

function addAttendee(data = {}) {
  const row = document.createElement('div');
  row.className = 'attendee-row';
  row.innerHTML = `<span class="row-number"></span><input name="attendee[]" type="text" placeholder="Staff member full name" value="${data.name || ''}" required /><input name="role[]" type="text" placeholder="Role / position" value="${data.role || ''}" /><label class="attendance-check"><input name="attended[]" type="checkbox" ${data.attended === false ? '' : 'checked'} /><span>Attended</span></label><button type="button" class="remove-row no-print" aria-label="Remove staff member">×</button>`;
  attendees.appendChild(row);
  renumberAttendees();
}

function renumberAttendees() { [...attendees.children].forEach((row, index) => { row.querySelector('.row-number').textContent = String(index + 1).padStart(2, '0'); }); }

function restoreDraft() {
  const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
  if (!saved) return;
  Object.entries(saved).forEach(([name, value]) => {
    const field = form.elements[name];
    if (field && !name.endsWith('[]')) { if (field.type === 'checkbox') field.checked = value; else field.value = value; }
  });
  if (saved.attendees?.length) { attendees.innerHTML = ''; saved.attendees.forEach(addAttendee); }
  document.querySelector('#followUpDetails').classList.toggle('is-hidden', !document.querySelector('#followUp').checked);
}

document.querySelector('#addAttendee').addEventListener('click', () => addAttendee());
attendees.addEventListener('click', (event) => { if (event.target.matches('.remove-row') && attendees.children.length > 1) { event.target.closest('.attendee-row').remove(); renumberAttendees(); saveDraft(); } });
document.querySelector('#followUp').addEventListener('change', (event) => document.querySelector('#followUpDetails').classList.toggle('is-hidden', !event.target.checked));
document.querySelector('#printButton').addEventListener('click', () => window.print());
document.querySelector('#clearButton').addEventListener('click', () => { if (window.confirm('Clear this training record and remove the saved draft?')) { localStorage.removeItem(storageKey); window.location.reload(); } });
document.querySelector('#emailButton').addEventListener('click', () => {
  if (!form.checkValidity()) { form.reportValidity(); return; }
  saveDraft();
  const get = (name) => form.elements[name]?.value || 'Not provided';
  const staff = [...document.querySelectorAll('[name="attendee[]"]')].map((field, index) => {
    const role = document.querySelectorAll('[name="role[]"]')[index]?.value || 'Role not provided';
    const attended = document.querySelectorAll('[name="attended[]"]')[index]?.checked ? 'Attended' : 'Did not attend';
    return `- ${field.value} (${role}) — ${attended}`;
  }).join('\n');
  const body = `Cove Management Limited — Staff Training Record\n\nTraining title: ${get('trainingTitle')}\nTraining date: ${get('trainingDate')}\nDuration: ${get('duration')} hours\nTraining type: ${get('trainingType')}\nDelivery method: ${get('deliveryMethod')}\nLocation / platform: ${get('location')}\n\nTrainer / facilitator: ${get('trainer')}\nDepartment / team: ${get('department')}\n\nStaff member(s) trained:\n${staff}\n\nLearning objectives:\n${get('objectives')}\n\nTopics covered:\n${get('topics')}\n\nAssessment method: ${get('assessment')}\nOutcome: ${get('outcome')}\n\nNotes, questions or concerns:\n${get('notes')}\n\nTrainer sign-off: ${get('trainerSignature')}\nReview date: ${get('reviewDate')}`;
  window.location.href = `mailto:${emailRecipient}?subject=${encodeURIComponent(`Staff training record — ${get('trainingTitle')}`)}&body=${encodeURIComponent(body)}`;
  formMessage.textContent = `Training record saved. Your email app should open with a copy addressed to ${emailRecipient}.`;
  formMessage.classList.add('show');
});
form.addEventListener('input', () => { refreshProgress(); saveDraft(); });
form.addEventListener('change', () => { refreshProgress(); saveDraft(); });
form.addEventListener('submit', (event) => { event.preventDefault(); if (!form.checkValidity()) { form.reportValidity(); return; } saveDraft(); formMessage.textContent = 'Training record saved successfully. You can now print or file this record.'; formMessage.classList.add('show'); formMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });

restoreDraft();
renumberAttendees();
refreshProgress();
