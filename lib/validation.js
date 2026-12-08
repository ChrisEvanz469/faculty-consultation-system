function validateConsultation({ faculty_id, consultation_date, time_slot, topic_agenda } = {}) {
  const errors = [];
  const facId = String(faculty_id || '').trim();
  const date  = String(consultation_date || '').trim();
  const slot  = String(time_slot || '').trim();
  const topic = String(topic_agenda || '').trim();

  if (!facId) errors.push('Faculty member is required.');
  if (!date)  errors.push('Consultation date is required.');
  if (!slot)  errors.push('Time slot is required.');
  if (topic.length < 5 || topic.length > 255) {
    errors.push('Topic agenda must be 5–255 characters.');
  }

  return {
    valid: errors.length === 0,
    errors,
    value: {
      faculty_id: facId,
      consultation_date: date,
      time_slot: slot,
      topic_agenda: topic
    }
  };
}

module.exports = { validateConsultation };