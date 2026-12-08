const { validateConsultation } = require('../lib/validation');

const base = {
  faculty_id: '3',
  consultation_date: '2026-12-20',
  time_slot: '10:00 AM - 10:30 AM',
  topic_agenda: 'Thesis title defense consultation'
};

describe('validateConsultation', () => {
  it('accepts a valid consultation booking', () => {
    const r = validateConsultation(base);
    expect(r.valid).toBe(true);
    expect(r.errors).toHaveLength(0);
  });

  it('rejects missing faculty_id', () => {
    expect(validateConsultation({ ...base, faculty_id: '' }).valid).toBe(false);
  });

  it('rejects missing consultation_date', () => {
    expect(validateConsultation({ ...base, consultation_date: '' }).valid).toBe(false);
  });

  it('rejects missing time_slot', () => {
    expect(validateConsultation({ ...base, time_slot: '' }).valid).toBe(false);
  });

  it.each([
    ['4 characters (below minimum)',   false, 'abcd'          ],
    ['5 characters (exact minimum)',   true,  'abcde'         ],
    ['255 characters (exact maximum)', true,  'x'.repeat(255) ],
    ['256 characters (above maximum)', false, 'x'.repeat(256) ]
  ])('topic_agenda of %s -> valid: %s', (label, expected, topic_agenda) => {
    expect(validateConsultation({ ...base, topic_agenda }).valid).toBe(expected);
  });

  it('rejects an empty topic_agenda', () => {
    expect(validateConsultation({ ...base, topic_agenda: '' }).valid).toBe(false);
  });

  it('rejects a topic_agenda with only spaces', () => {
    expect(validateConsultation({ ...base, topic_agenda: '       ' }).valid).toBe(false);
  });

  it('trims surrounding whitespace before measuring', () => {
    const r = validateConsultation({ ...base, topic_agenda: '   Capstone check   ' });
    expect(r.valid).toBe(true);
    expect(r.value.topic_agenda).toBe('Capstone check');
  });

  it('accepts ñ and apostrophes', () => {
    expect(validateConsultation({ ...base, topic_agenda: "Peñafrancia O'Brien research" }).valid).toBe(true);
  });

  it('handles a missing body without throwing', () => {
    expect(validateConsultation().valid).toBe(false);
  });
});