import React, { useState, useEffect } from 'react';
import { Car, Truck, Bus, CheckCircle, XCircle, Clock, AlertTriangle, Send, Users, Calendar, MapPin, DollarSign, BarChart3, Settings, ChevronRight, Sparkles, RefreshCw } from 'lucide-react';

// Mock Data
const vehicleInventory = [
  { id: 1, type: 'Sedan', name: 'Toyota Camry', capacity: 4, available: true, dailyRate: 45, mileageRate: 0.35, icon: Car },
  { id: 2, type: 'Sedan', name: 'Honda Accord', capacity: 4, available: true, dailyRate: 45, mileageRate: 0.35, icon: Car },
  { id: 3, type: 'SUV', name: 'Ford Explorer', capacity: 7, available: true, dailyRate: 65, mileageRate: 0.45, icon: Car },
  { id: 4, type: 'SUV', name: 'Chevy Tahoe', capacity: 7, available: false, dailyRate: 70, mileageRate: 0.48, icon: Car },
  { id: 5, type: 'Van', name: 'Honda Odyssey', capacity: 8, available: true, dailyRate: 75, mileageRate: 0.50, icon: Bus },
  { id: 6, type: 'Van', name: 'Ford Transit', capacity: 12, available: true, dailyRate: 95, mileageRate: 0.55, icon: Bus },
  { id: 7, type: 'Truck', name: 'Ford F-150', capacity: 3, available: true, dailyRate: 60, mileageRate: 0.42, icon: Truck },
  { id: 8, type: 'Truck', name: 'Chevy Silverado', capacity: 3, available: false, dailyRate: 60, mileageRate: 0.42, icon: Truck },
];

const mockRequests = [
  { id: 'REQ-001', requestor: 'John Smith', dept: 'Sales', vehicle: 'Ford Explorer', dates: 'Nov 22-24', status: 'pending_confirmation', flagged: false, cost: 195 },
  { id: 'REQ-002', requestor: 'Sarah Johnson', dept: 'HR', vehicle: 'Toyota Camry', dates: 'Nov 25', status: 'confirmed', flagged: false, cost: 45 },
  { id: 'REQ-003', requestor: 'Mike Davis', dept: 'Engineering', vehicle: 'Ford Transit', dates: 'Nov 22-Dec 5', status: 'pending_review', flagged: true, cost: 1330, flagReason: 'Extended duration (14 days)' },
  { id: 'REQ-004', requestor: 'Emily Chen', dept: 'Marketing', vehicle: 'Honda Accord', dates: 'Nov 23-24', status: 'booked', flagged: false, cost: 90 },
];

const analyticsData = {
  totalRequests: 156,
  approvedThisMonth: 42,
  avgUtilization: 78,
  popularVehicle: 'Ford Explorer',
  peakDay: 'Monday',
  weeklyData: [12, 18, 15, 22, 19, 8, 5],
};

export default function MotorPoolDashboard() {
  const [activeTab, setActiveTab] = useState('request');
  const [requests, setRequests] = useState(mockRequests);
  const [formStep, setFormStep] = useState(1);
  const [isChecking, setIsChecking] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [availableVehicles, setAvailableVehicles] = useState([]);
  const [formData, setFormData] = useState({
    passengers: '',
    purpose: '',
    startDate: '',
    endDate: '',
    destination: '',
    estimatedMiles: '',
    needsCargo: false,
  });

  // AI Vehicle Recommendation Logic
  const getAIRecommendation = (data) => {
    const passengers = parseInt(data.passengers) || 1;
    const needsCargo = data.needsCargo;
    const miles = parseInt(data.estimatedMiles) || 0;
    
    let recommendedType = 'Sedan';
    let reason = '';
    
    if (passengers > 7) {
      recommendedType = 'Van';
      reason = `With ${passengers} passengers, a van provides comfortable seating for everyone.`;
    } else if (passengers > 4 || needsCargo) {
      recommendedType = 'SUV';
      reason = needsCargo 
        ? 'SUV recommended for cargo space requirements.'
        : `SUV offers comfortable seating for ${passengers} passengers with extra luggage room.`;
    } else if (needsCargo && passengers <= 3) {
      recommendedType = 'Truck';
      reason = 'Truck recommended for cargo hauling with smaller passenger count.';
    } else {
      reason = 'Sedan is most cost-effective for your trip parameters.';
    }
    
    if (miles > 200) {
      reason += ' Consider fuel efficiency for longer distances.';
    }
    
    return { recommendedType, reason };
  };

  // Check Availability (simulated)
  const checkAvailability = () => {
    setIsChecking(true);
    setTimeout(() => {
      const recommendation = getAIRecommendation(formData);
      setAiSuggestion(recommendation);
      
      const available = vehicleInventory.filter(v => 
        v.available && 
        v.capacity >= parseInt(formData.passengers || 1)
      );
      setAvailableVehicles(available);
      setIsChecking(false);
      setFormStep(2);
    }, 1500);
  };

  // Calculate Cost
  const calculateCost = (vehicle) => {
    if (!vehicle || !formData.startDate) return 0;
    const start = new Date(formData.startDate);
    const end = formData.endDate ? new Date(formData.endDate) : start;
    const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1);
    const miles = parseInt(formData.estimatedMiles) || 0;
    return (vehicle.dailyRate * days) + (vehicle.mileageRate * miles);
  };

  // Check for flags
  const checkForFlags = () => {
    const flags = [];
    const start = new Date(formData.startDate);
    const end = formData.endDate ? new Date(formData.endDate) : start;
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    
    if (days > 7) flags.push(`Extended duration (${days} days)`);
    if (start.getDay() === 0 || start.getDay() === 6) flags.push('Weekend pickup');
    if (parseInt(formData.estimatedMiles) > 500) flags.push('High mileage request');
    
    return flags;
  };

  // Submit Request
  const submitRequest = () => {
    const flags = checkForFlags();
    const newRequest = {
      id: `REQ-${String(requests.length + 5).padStart(3, '0')}`,
      requestor: 'Current User',
      dept: 'Your Department',
      vehicle: selectedVehicle.name,
      dates: formData.endDate 
        ? `${new Date(formData.startDate).toLocaleDateString('en-US', {month: 'short', day: 'numeric'})} - ${new Date(formData.endDate).toLocaleDateString('en-US', {month: 'short', day: 'numeric'})}`
        : new Date(formData.startDate).toLocaleDateString('en-US', {month: 'short', day: 'numeric'}),
      status: flags.length > 0 ? 'pending_review' : 'pending_confirmation',
      flagged: flags.length > 0,
      flagReason: flags.join(', '),
      cost: calculateCost(selectedVehicle),
    };
    setRequests([newRequest, ...requests]);
    setFormStep(4);
  };

  const resetForm = () => {
    setFormStep(1);
    setFormData({
      passengers: '',
      purpose: '',
      startDate: '',
      endDate: '',
      destination: '',
      estimatedMiles: '',
      needsCargo: false,
    });
    setSelectedVehicle(null);
    setAiSuggestion(null);
    setAvailableVehicles([]);
  };

  const StatusBadge = ({ status }) => {
    const styles = {
      pending_confirmation: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Awaiting Confirmation' },
      pending_review: { bg: 'bg-orange-100', text: 'text-orange-800', label: 'Admin Review' },
      confirmed: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Confirmed' },
      booked: { bg: 'bg-green-100', text: 'text-green-800', label: 'Booked in Momentus' },
      rejected: { bg: 'bg-red-100', text: 'text-red-800', label: 'Rejected' },
    };
    const style = styles[status] || styles.pending_confirmation;
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${style.bg} ${style.text}`}>
        {style.label}
      </span>
    );
  };

  // Request Form View
  const RequestView = () => (
    <div className="space-y-6">
      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-8">
        {['Request Details', 'Select Vehicle', 'Confirm & Review', 'Complete'].map((step, idx) => (
          <div key={step} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
              ${formStep > idx + 1 ? 'bg-green-500 text-white' : formStep === idx + 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
              {formStep > idx + 1 ? <CheckCircle size={16} /> : idx + 1}
            </div>
            <span className={`ml-2 text-sm ${formStep >= idx + 1 ? 'text-gray-900' : 'text-gray-400'}`}>{step}</span>
            {idx < 3 && <ChevronRight className="mx-4 text-gray-300" size={20} />}
          </div>
        ))}
      </div>

      {/* Step 1: Request Details */}
      {formStep === 1 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Sparkles className="text-blue-500" size={20} />
            Tell us about your trip
          </h3>
          <p className="text-sm text-gray-500 mb-6">Our AI will recommend the best vehicle based on your needs.</p>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Number of Passengers</label>
              <input
                type="number"
                min="1"
                max="15"
                value={formData.passengers}
                onChange={(e) => setFormData({...formData, passengers: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="How many people?"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Trip Purpose</label>
              <select
                value={formData.purpose}
                onChange={(e) => setFormData({...formData, purpose: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select purpose...</option>
                <option value="client_meeting">Client Meeting</option>
                <option value="conference">Conference/Event</option>
                <option value="site_visit">Site Visit</option>
                <option value="training">Training</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date (optional)</label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
              <input
                type="text"
                value={formData.destination}
                onChange={(e) => setFormData({...formData, destination: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Where are you going?"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Miles</label>
              <input
                type="number"
                value={formData.estimatedMiles}
                onChange={(e) => setFormData({...formData, estimatedMiles: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Round trip estimate"
              />
            </div>
          </div>
          
          <div className="mt-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.needsCargo}
                onChange={(e) => setFormData({...formData, needsCargo: e.target.checked})}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">I need to transport cargo/equipment</span>
            </label>
          </div>

          <button
            onClick={checkAvailability}
            disabled={!formData.passengers || !formData.startDate}
            className="mt-6 w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isChecking ? (
              <>
                <RefreshCw className="animate-spin" size={18} />
                Checking Availability...
              </>
            ) : (
              <>
                Check Availability
                <ChevronRight size={18} />
              </>
            )}
          </button>
        </div>
      )}

      {/* Step 2: Vehicle Selection */}
      {formStep === 2 && (
        <div className="space-y-4">
          {/* AI Recommendation */}
          {aiSuggestion && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Sparkles className="text-blue-600" size={20} />
                </div>
                <div>
                  <h4 className="font-semibold text-blue-900">AI Recommendation: {aiSuggestion.recommendedType}</h4>
                  <p className="text-sm text-blue-700 mt-1">{aiSuggestion.reason}</p>
                </div>
              </div>
            </div>
          )}

          {availableVehicles.length > 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Car className="text-gray-600" size={20} />
                Available Vehicles ({availableVehicles.length})
              </h3>
              
              <div className="grid gap-3">
                {availableVehicles.map((vehicle) => {
                  const isRecommended = vehicle.type === aiSuggestion?.recommendedType;
                  const cost = calculateCost(vehicle);
                  const VehicleIcon = vehicle.icon;
                  
                  return (
                    <div
                      key={vehicle.id}
                      onClick={() => setSelectedVehicle(vehicle)}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        selectedVehicle?.id === vehicle.id 
                          ? 'border-blue-500 bg-blue-50' 
                          : isRecommended 
                            ? 'border-green-300 bg-green-50 hover:border-green-400' 
                            : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <VehicleIcon size={24} className="text-gray-600" />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{vehicle.name}</span>
                              {isRecommended && (
                                <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">Recommended</span>
                              )}
                            </div>
                            <div className="text-sm text-gray-500 flex items-center gap-3">
                              <span className="flex items-center gap-1">
                                <Users size={14} /> {vehicle.capacity} seats
                              </span>
                              <span>{vehicle.type}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-semibold text-gray-900">${cost.toFixed(2)}</div>
                          <div className="text-xs text-gray-500">${vehicle.dailyRate}/day + ${vehicle.mileageRate}/mi</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setFormStep(1)}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Back
                </button>
                <button
                  onClick={() => setFormStep(3)}
                  disabled={!selectedVehicle}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Continue to Review
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
              <XCircle className="mx-auto text-red-400 mb-3" size={48} />
              <h3 className="text-lg font-semibold text-gray-900">No Vehicles Available</h3>
              <p className="text-gray-500 mt-1">No vehicles match your requirements for the selected dates.</p>
              <button
                onClick={() => setFormStep(1)}
                className="mt-4 px-6 py-2 bg-gray-100 rounded-lg text-gray-700 hover:bg-gray-200"
              >
                Modify Request
              </button>
            </div>
          )}
        </div>
      )}

      {/* Step 3: Confirmation */}
      {formStep === 3 && selectedVehicle && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <CheckCircle className="text-green-500" size={20} />
            Review & Confirm Your Reservation
          </h3>

          {checkForFlags().length > 0 && (
            <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-2">
              <AlertTriangle className="text-orange-500 mt-0.5" size={18} />
              <div>
                <p className="text-sm font-medium text-orange-800">This request will require admin review</p>
                <p className="text-xs text-orange-600 mt-1">{checkForFlags().join(' • ')}</p>
              </div>
            </div>
          )}
          
          <div className="grid grid-cols-2 gap-6 py-4">
            <div className="space-y-3">
              <div>
                <span className="text-xs text-gray-500 uppercase tracking-wide">Vehicle</span>
                <p className="font-medium">{selectedVehicle.name}</p>
              </div>
              <div>
                <span className="text-xs text-gray-500 uppercase tracking-wide">Dates</span>
                <p className="font-medium">
                  {new Date(formData.startDate).toLocaleDateString('en-US', {weekday: 'short', month: 'short', day: 'numeric'})}
                  {formData.endDate && ` - ${new Date(formData.endDate).toLocaleDateString('en-US', {weekday: 'short', month: 'short', day: 'numeric'})}`}
                </p>
              </div>
              <div>
                <span className="text-xs text-gray-500 uppercase tracking-wide">Destination</span>
                <p className="font-medium">{formData.destination || 'Not specified'}</p>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <span className="text-xs text-gray-500 uppercase tracking-wide">Passengers</span>
                <p className="font-medium">{formData.passengers}</p>
              </div>
              <div>
                <span className="text-xs text-gray-500 uppercase tracking-wide">Est. Mileage</span>
                <p className="font-medium">{formData.estimatedMiles || 0} miles</p>
              </div>
              <div>
                <span className="text-xs text-gray-500 uppercase tracking-wide">Purpose</span>
                <p className="font-medium capitalize">{formData.purpose?.replace('_', ' ') || 'Not specified'}</p>
              </div>
            </div>
          </div>
          
          <div className="border-t pt-4 mt-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Estimated Total Cost</span>
              <span className="text-2xl font-bold text-gray-900">${calculateCost(selectedVehicle).toFixed(2)}</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">Final cost may vary based on actual mileage</p>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={() => setFormStep(2)}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Back
            </button>
            <button
              onClick={submitRequest}
              className="flex-1 bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 flex items-center justify-center gap-2"
            >
              <CheckCircle size={18} />
              Confirm Reservation
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Success */}
      {formStep === 4 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-green-500" size={32} />
          </div>
          <h3 className="text-xl font-semibold text-gray-900">Request Submitted!</h3>
          <p className="text-gray-500 mt-2 max-w-md mx-auto">
            {requests[0]?.flagged 
              ? 'Your request has been flagged for admin review. You\'ll be notified once approved.'
              : 'Your reservation is pending confirmation. Check your email for next steps.'}
          </p>
          <div className="mt-4 p-3 bg-gray-50 rounded-lg inline-block">
            <span className="text-sm text-gray-500">Request ID: </span>
            <span className="font-mono font-medium">{requests[0]?.id}</span>
          </div>
          <button
            onClick={resetForm}
            className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Submit Another Request
          </button>
        </div>
      )}
    </div>
  );

  // Admin View
  const AdminView = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Request Queue</h3>
        <div className="flex gap-2">
          <select className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm">
            <option>All Statuses</option>
            <option>Pending Review</option>
            <option>Awaiting Confirmation</option>
            <option>Confirmed</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Request ID</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Requestor</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vehicle</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dates</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cost</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {requests.map((req) => (
              <tr key={req.id} className={req.flagged ? 'bg-orange-50' : ''}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    {req.flagged && <AlertTriangle className="text-orange-500" size={16} />}
                    <span className="font-mono text-sm">{req.id}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div>
                    <p className="font-medium text-sm">{req.requestor}</p>
                    <p className="text-xs text-gray-500">{req.dept}</p>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm">{req.vehicle}</td>
                <td className="px-4 py-3 text-sm">{req.dates}</td>
                <td className="px-4 py-3 text-sm font-medium">${req.cost}</td>
                <td className="px-4 py-3"><StatusBadge status={req.status} /></td>
                <td className="px-4 py-3">
                  {(req.status === 'pending_review' || req.status === 'pending_confirmation') && (
                    <div className="flex gap-1">
                      <button 
                        onClick={() => {
                          setRequests(requests.map(r => 
                            r.id === req.id ? {...r, status: 'booked', flagged: false} : r
                          ));
                        }}
                        className="p-1.5 text-green-600 hover:bg-green-50 rounded"
                      >
                        <CheckCircle size={18} />
                      </button>
                      <button 
                        onClick={() => {
                          setRequests(requests.map(r => 
                            r.id === req.id ? {...r, status: 'rejected'} : r
                          ));
                        }}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                      >
                        <XCircle size={18} />
                      </button>
                    </div>
                  )}
                  {req.status === 'confirmed' && (
                    <button 
                      onClick={() => {
                        setRequests(requests.map(r => 
                          r.id === req.id ? {...r, status: 'booked'} : r
                        ));
                      }}
                      className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      <Send size={14} /> Send to Momentus
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Flagged Items Alert */}
      {requests.filter(r => r.flagged).length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
          <h4 className="font-semibold text-orange-800 flex items-center gap-2">
            <AlertTriangle size={18} />
            Flagged Requests Requiring Review ({requests.filter(r => r.flagged).length})
          </h4>
          <div className="mt-2 space-y-2">
            {requests.filter(r => r.flagged).map(req => (
              <div key={req.id} className="flex justify-between items-center text-sm">
                <span>{req.id} - {req.requestor}</span>
                <span className="text-orange-600">{req.flagReason}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // Analytics View
  const AnalyticsView = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Requests', value: analyticsData.totalRequests, icon: Car, color: 'blue' },
          { label: 'Approved This Month', value: analyticsData.approvedThisMonth, icon: CheckCircle, color: 'green' },
          { label: 'Fleet Utilization', value: `${analyticsData.avgUtilization}%`, icon: BarChart3, color: 'purple' },
          { label: 'Peak Day', value: analyticsData.peakDay, icon: Calendar, color: 'orange' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg bg-${stat.color}-100`}>
                <stat.icon className={`text-${stat.color}-600`} size={20} />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h4 className="font-semibold mb-4">Weekly Request Volume</h4>
          <div className="flex items-end gap-2 h-40">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => (
              <div key={day} className="flex-1 flex flex-col items-center">
                <div 
                  className="w-full bg-blue-500 rounded-t"
                  style={{ height: `${(analyticsData.weeklyData[idx] / 25) * 100}%` }}
                />
                <span className="text-xs text-gray-500 mt-2">{day}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h4 className="font-semibold mb-4">Vehicle Type Distribution</h4>
          <div className="space-y-3">
            {[
              { type: 'SUV', pct: 45, color: 'bg-blue-500' },
              { type: 'Sedan', pct: 30, color: 'bg-green-500' },
              { type: 'Van', pct: 15, color: 'bg-purple-500' },
              { type: 'Truck', pct: 10, color: 'bg-orange-500' },
            ].map((item) => (
              <div key={item.type}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{item.type}</span>
                  <span className="font-medium">{item.pct}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-xl p-6">
        <h4 className="font-semibold text-indigo-900 flex items-center gap-2 mb-3">
          <Sparkles size={18} />
          AI-Generated Insights
        </h4>
        <div className="grid grid-cols-2 gap-4 text-sm text-indigo-800">
          <div className="p-3 bg-white/50 rounded-lg">
            <p className="font-medium">📈 Demand Forecast</p>
            <p className="mt-1">SUV requests expected to increase 15% next month based on seasonal patterns.</p>
          </div>
          <div className="p-3 bg-white/50 rounded-lg">
            <p className="font-medium">⚡ Efficiency Opportunity</p>
            <p className="mt-1">Consider adding 1 more SUV to fleet - current utilization at 92% during peak days.</p>
          </div>
          <div className="p-3 bg-white/50 rounded-lg">
            <p className="font-medium">🎯 Cost Optimization</p>
            <p className="mt-1">Sedan requests averaging 40 miles could save $12/trip with hybrid vehicle options.</p>
          </div>
          <div className="p-3 bg-white/50 rounded-lg">
            <p className="font-medium">📊 Anomaly Detected</p>
            <p className="mt-1">Engineering dept requests up 200% this month - may need departmental follow-up.</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Car className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Motor Pool Dashboard</h1>
              <p className="text-sm text-gray-500">Vehicle Request Management System</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">Connected to Momentus</span>
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200 px-6">
        <nav className="flex gap-6">
          {[
            { id: 'request', label: 'New Request', icon: Car },
            { id: 'admin', label: 'Admin Queue', icon: Settings },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-4 border-b-2 transition-colors ${
                activeTab === tab.id 
                  ? 'border-blue-600 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
              {tab.id === 'admin' && requests.filter(r => r.flagged).length > 0 && (
                <span className="px-1.5 py-0.5 bg-orange-500 text-white text-xs rounded-full">
                  {requests.filter(r => r.flagged).length}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <main className="p-6 max-w-6xl mx-auto">
        {activeTab === 'request' && <RequestView />}
        {activeTab === 'admin' && <AdminView />}
        {activeTab === 'analytics' && <AnalyticsView />}
      </main>
    </div>
  );
}
