const request = require('supertest');
const app = require('../../app');

async function loginAs(username, password = 'test-password') {
  const agent = request.agent(app);
  const res = await agent.post('/login').type('form').send({ username, password });
  if (![302, 303].includes(res.status)) {
    throw new Error('Login failed for ' + username + ' (status ' + res.status + ')');
  }
  return agent;
}

module.exports = { loginAs };