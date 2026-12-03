import { api } from './api'
console.log('Passenger service initialized')
export const passengerService = {
  list: () => api.get('/passengers'),
  create: (passenger) => api.post('/passengers', passenger),
  update: (id, passenger) => api.put(`/passengers/${id}`, passenger),
  remove: (id) => api.delete(`/passengers/${id}`),
}
