const Service = require('../models/service.model');
const sendEmail = require('../utils/sendEmail');
const mongoose = require('mongoose');

/** helper cost calculator */
function getCostForType(type) {
  if (type === 'basic') return 1000;
  if (type === 'premium') return 2000;
  if (type === 'full') return 3000;
  throw new Error('Invalid serviceType');
}

/** POST /api/service/book */
const bookService = async (req, res, next) => {
  try {
    const { vehicleModel, serviceType, bookingDate } = req.body;
    if (!vehicleModel || !serviceType || !bookingDate) return res.status(400).json({ error: 'Missing fields' });

    const cost = getCostForType(serviceType);
    const booking = await Service.create({
      userId: req.user._id,
      vehicleModel,
      serviceType,
      bookingDate: new Date(bookingDate),
      cost
    });

    // send booking confirmation to user and superadmin
    const html = `<h3>AutoCare Service Center</h3>
      <p>Your vehicle service has been successfully booked!</p>
      <p><strong>Service type:</strong> ${serviceType}</p>
      <p><strong>Booking date:</strong> ${new Date(booking.bookingDate).toLocaleString()}</p>
      <p><strong>Total cost:</strong> ₹${cost}</p>
      <p><strong>Booking ID:</strong> ${booking._id}</p>`;

    const superAdmin = process.env.SUPERADMIN_EMAIL;
    const recipients = [req.user.email];
    if (superAdmin) recipients.push(superAdmin);

    const info = await sendEmail({ to: recipients.join(','), subject: 'Booking confirmation - AutoCare', html });

    res.status(201).json({ message: 'Service booked successfully', serviceId: booking._id, emailPreview: info.preview });
  } catch (err) {
    next(err);
  }
};

/** PATCH /api/service/complete/:id */
const completeService = async (req, res, next) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: 'Invalid id' });

    const service = await Service.findById(id).populate('userId', 'email name');
    if (!service) return res.status(404).json({ error: 'Service not found' });

    service.status = 'completed';
    await service.save();

    // notify user and superadmin
    const html = `<h3>AutoCare Service Center</h3>
      <p>Your service has been completed.</p>
      <p><strong>Service type:</strong> ${service.serviceType}</p>
      <p><strong>Booking ID:</strong> ${service._id}</p>`;

    const superAdmin = process.env.SUPERADMIN_EMAIL;
    const recipients = [service.userId.email];
    if (superAdmin) recipients.push(superAdmin);

    const info = await sendEmail({ to: recipients.join(','), subject: 'Service completed - AutoCare', html });

    res.json({ message: 'Service marked completed', serviceId: service._id, emailPreview: info.preview });
  } catch (err) {
    next(err);
  }
};

/** GET /api/service/report - aggregated analytics */
const getReport = async (req, res, next) => {
  try {
    // aggregate:
    const pipeline = [
      {
        $group: {
          _id: '$serviceType',
          count: { $sum: 1 },
          totalRevenue: { $sum: '$cost' }
        }
      }
    ];
    const breakdown = await Service.aggregate(pipeline);

    const totalBookingsResp = await Service.aggregate([{ $count: 'total' }]);
    const totalBookings = totalBookingsResp.length ? totalBookingsResp[0].total : 0;

    const revenueResp = await Service.aggregate([{ $group: { _id: null, total: { $sum: '$cost' } } }]);
    const totalRevenue = revenueResp.length ? revenueResp[0].total : 0;

    // average cost per user:
    const avgPerUserResp = await Service.aggregate([
      { $group: { _id: '$userId', userTotal: { $sum: '$cost' } } },
      { $group: { _id: null, avgCostPerUser: { $avg: '$userTotal' } } }
    ]);
    const avgCostPerUser = avgPerUserResp.length ? Math.round(avgPerUserResp[0].avgCostPerUser) : 0;

    const serviceBreakdown = breakdown.map(b => ({ serviceType: b._id, count: b.count, totalRevenue: b.totalRevenue }));

    res.json({
      totalBookings,
      totalRevenue,
      avgCostPerUser,
      serviceBreakdown
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { bookService, completeService, getReport };