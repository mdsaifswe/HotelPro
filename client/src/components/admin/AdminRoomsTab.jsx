import { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, Power, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { roomService } from '../../services/roomService';
import { extractApiError, formatCurrency, ROOM_CATEGORIES } from '../../utils/formatters';
import LoadingSpinner from '../common/LoadingSpinner';
import ConfirmModal from '../common/ConfirmModal';
import ImageWithFallback from '../common/ImageWithFallback';

const EMPTY_FORM = {
  title: '',
  category: 'Standard',
  description: '',
  price: '',
  maxGuests: 2,
  amenitiesText: 'High-Speed WiFi, Air Conditioning, Smart TV',
  imagesText: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80',
  isAvailable: true,
  featured: false,
};

const AdminRoomsTab = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadRooms = useCallback(async () => {
    setLoading(true);
    try {
      const data = await roomService.getRooms({ limit: 50, sort: 'newest' });
      setRooms(data.rooms || []);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load rooms'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  const openCreateModal = () => {
    setEditingRoom(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (room) => {
    setEditingRoom(room);
    setForm({
      title: room.title,
      category: room.category || 'Standard',
      description: room.description,
      price: String(room.price),
      maxGuests: room.maxGuests,
      amenitiesText: (room.amenities || []).join(', '),
      imagesText: (room.images || []).join('\n'),
      isAvailable: room.isAvailable,
      featured: Boolean(room.featured),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const amenities = form.amenitiesText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    const images = form.imagesText
      .split(/[\n,]+/)
      .map((item) => item.trim())
      .filter(Boolean);

    if (amenities.length === 0) {
      toast.error('Please enter at least one amenity.');
      return;
    }
    if (images.length === 0) {
      toast.error('Please enter at least one valid image URL.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      category: form.category,
      description: form.description.trim(),
      price: Number(form.price),
      maxGuests: Number(form.maxGuests),
      amenities,
      images,
      isAvailable: Boolean(form.isAvailable),
      featured: Boolean(form.featured),
    };

    setSaving(true);
    try {
      if (editingRoom) {
        await roomService.updateRoom(editingRoom._id, payload);
        toast.success('Room updated successfully');
      } else {
        await roomService.createRoom(payload);
        toast.success('Room created successfully');
      }
      setModalOpen(false);
      await loadRooms();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save room'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAvailability = async (room) => {
    try {
      await roomService.updateRoom(room._id, { isAvailable: !room.isAvailable });
      toast.success(`Room "${room.title}" is now ${!room.isAvailable ? 'available' : 'disabled'}`);
      await loadRooms();
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to update room availability'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await roomService.deleteRoom(deleteTarget._id);
      toast.success('Room deleted successfully');
      setDeleteTarget(null);
      await loadRooms();
    } catch (err) {
      toast.error(extractApiError(err, 'Cannot delete room'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading room inventory..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-semibold text-navy-900">
            Room Inventory ({rooms.length})
          </h3>
          <p className="text-sm text-slate-600">
            Create, edit, enable/disable rooms, or remove unbooked rooms.
          </p>
        </div>
        <button type="button" onClick={openCreateModal} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add New Room
        </button>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-5 py-3">Room</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Price / Night</th>
                <th className="px-5 py-3">Capacity</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {rooms.map((room) => (
                <tr key={room._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <ImageWithFallback
                        src={room.images?.[0]}
                        alt={room.title}
                        className="h-11 w-16 rounded-lg object-cover bg-slate-200"
                      />
                      <div>
                        <p className="font-semibold text-navy-900">{room.title}</p>
                        <p className="text-xs text-slate-500">
                          {(room.amenities || []).slice(0, 3).join(' • ')}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">{room.category}</td>
                  <td className="px-5 py-3.5 font-semibold text-navy-900">
                    {formatCurrency(room.price)}
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">{room.maxGuests} Guests</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        room.isAvailable
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {room.isAvailable ? 'Available' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(room)}
                        title={room.isAvailable ? 'Disable room' : 'Enable room'}
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 hover:text-navy-900"
                      >
                        <Power className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(room)}
                        title="Edit room"
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 hover:text-navy-900"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(room)}
                        title="Delete room"
                        className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-xl font-semibold text-navy-900">
                {editingRoom ? `Edit ${editingRoom.title}` : 'Add New Room'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="room-title" className="mb-1 block text-xs font-semibold text-slate-700">
                    Room Title
                  </label>
                  <input
                    id="room-title"
                    type="text"
                    required
                    minLength={3}
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label htmlFor="room-category" className="mb-1 block text-xs font-semibold text-slate-700">
                    Category
                  </label>
                  <select
                    id="room-category"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field"
                  >
                    {ROOM_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="room-price" className="mb-1 block text-xs font-semibold text-slate-700">
                    Price per Night ($)
                  </label>
                  <input
                    id="room-price"
                    type="number"
                    required
                    min={1}
                    max={100000}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label htmlFor="room-guests" className="mb-1 block text-xs font-semibold text-slate-700">
                    Max Guests
                  </label>
                  <input
                    id="room-guests"
                    type="number"
                    required
                    min={1}
                    max={20}
                    value={form.maxGuests}
                    onChange={(e) => setForm({ ...form, maxGuests: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="room-desc" className="mb-1 block text-xs font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  id="room-desc"
                  rows={3}
                  required
                  minLength={10}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="room-amenities" className="mb-1 block text-xs font-semibold text-slate-700">
                  Amenities (comma-separated)
                </label>
                <input
                  id="room-amenities"
                  type="text"
                  required
                  value={form.amenitiesText}
                  onChange={(e) => setForm({ ...form, amenitiesText: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="room-images" className="mb-1 block text-xs font-semibold text-slate-700">
                  Image URLs (one per line or comma-separated)
                </label>
                <textarea
                  id="room-images"
                  rows={2}
                  required
                  value={form.imagesText}
                  onChange={(e) => setForm({ ...form, imagesText: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-navy-900"
                  />
                  Available for Booking
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-navy-900"
                  />
                  Featured on Homepage
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : editingRoom ? 'Update Room' : 'Create Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Room"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? Rooms with active reservations cannot be deleted and must be disabled instead.`}
        confirmLabel="Delete Room"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default AdminRoomsTab;
