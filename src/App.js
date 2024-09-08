import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

const Dashboard = () => {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [devicesWithoutUser, setDevicesWithoutUser] = useState([]);
    const [showWithoutUser, setShowWithoutUser] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [editingDevice, setEditingDevice] = useState(null);
    const [showEditPopup, setShowEditPopup] = useState(false);
    const [deviceToDelete, setDeviceToDelete] = useState(null);
    const [showDeletePopup, setShowDeletePopup] = useState(false);

    useEffect(() => {
        axios.get('http://iot.mycdncloud.com:3005/users')
            .then(response => {
                setUsers(response.data);
                setFilteredUsers(response.data);
            })
            .catch(error => console.error('Error fetching users:', error));

        axios.get('http://iot.mycdncloud.com:3005/devices/without-user')
            .then(response => {
                setDevicesWithoutUser(response.data);
            })
            .catch(error => console.error('Error fetching devices:', error));
    }, []);

    const handleSearch = (event) => {
        const query = event.target.value.toLowerCase();
        setSearchQuery(query);
        const filtered = users.filter(user =>
            user.username.toLowerCase().includes(query) ||
            user.user_id.toLowerCase().includes(query)
        );
        setFilteredUsers(filtered);
    };

    const handleEditClick = (device) => {
        setEditingDevice(device);
        setShowEditPopup(true);
    };

    const handleEditSubmit = (event) => {
        event.preventDefault();
        axios.put(`http://iot.mycdncloud.com:3005/devices/${editingDevice.device_id}`, editingDevice)
            .then(() => {
                setShowEditPopup(false);
                window.location.reload();
            })
            .catch(error => console.error('Error updating device:', error));
    };

    const handleDeleteClick = (device_id) => {
        setDeviceToDelete(device_id);
        setShowDeletePopup(true);
    };

    const confirmDelete = () => {
        axios.delete(`http://iot.mycdncloud.com:3005/devices/${deviceToDelete}`)
            .then(() => {
                setShowDeletePopup(false);
                window.location.reload();
            })
            .catch(error => console.error('Error deleting device:', error));
    };

    const handleInputChange = (event) => {
        const { name, value } = event.target;
        setEditingDevice({ ...editingDevice, [name]: value });
    };

    return (
        <div className="dashboard-container">
            <h1>Device Dashboard</h1>
            <div className="search-bar">
                <input
                    type="text"
                    value={searchQuery}
                    onChange={handleSearch}
                    placeholder="Search by username or user ID..."
                />
            </div>
            <div>
                <label>
                    <input
                        type="checkbox"
                        checked={showWithoutUser}
                        onChange={() => setShowWithoutUser(!showWithoutUser)}
                    />
                    Show devices without a user
                </label>
            </div>

            {showWithoutUser ? (
                <div className="device-list">
                    <h2>Devices without user</h2>
                    <ul>
                        {devicesWithoutUser.map(device => (
                            <li key={device.device_id}>
                                {device.name} ({device.type}) - State Topic: {device.state_topic}
                                <div className="actions">
                                    <button className="edit-btn" onClick={() => handleEditClick(device)}>Edit</button>
                                    <button className="delete-btn" onClick={() => handleDeleteClick(device.device_id)}>Delete</button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : (
                <div className="user-list">
                    {filteredUsers.reduce((grouped, currentUser) => {
                        const existingGroup = grouped.find(group => group.user_id === currentUser.user_id);
                        if (existingGroup) {
                            existingGroup.devices.push(currentUser);
                        } else {
                            grouped.push({
                                user_id: currentUser.user_id,
                                username: currentUser.username,
                                devices: currentUser.device_id ? [currentUser] : []
                            });
                        }
                        return grouped;
                    }, []).map(user => (
                        <div key={user.user_id} className="user">
                            <h3>{user.username} (ID: {user.user_id})</h3>
                            <ul className="device-details">
                                {user.devices.map(device => (
                                    <li key={device.device_id}>
                                        <strong>{device.name} ({device.type})</strong><br />
                                        State Topic: {device.state_topic} <br />
                                        Command Topic: {device.command_topic} <br />
                                        Payload On: {device.payload_on}, Payload Off: {device.payload_off}
                                        <div className="actions">
                                            <button className="edit-btn" onClick={() => handleEditClick(device)}>Edit</button>
                                            <button className="delete-btn" onClick={() => handleDeleteClick(device.device_id)}>Delete</button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            )}

            {showEditPopup && (
                <div className="popup">
                    <div className="popup-inner">
                        <h2>Edit Device</h2>
                        <form onSubmit={handleEditSubmit} className="edit-form">
                            <div className="form-group">
                                <label>Name:</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={editingDevice.name}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>Type:</label>
                                <input
                                    type="text"
                                    name="type"
                                    value={editingDevice.type}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>State Topic:</label>
                                <input
                                    type="text"
                                    name="state_topic"
                                    value={editingDevice.state_topic}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>Command Topic:</label>
                                <input
                                    type="text"
                                    name="command_topic"
                                    value={editingDevice.command_topic}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>Payload On:</label>
                                <input
                                    type="text"
                                    name="payload_on"
                                    value={editingDevice.payload_on}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>Payload Off:</label>
                                <input
                                    type="text"
                                    name="payload_off"
                                    value={editingDevice.payload_off}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div className="form-actions">
                                <button type="submit">Save</button>
                                <button type="button" onClick={() => setShowEditPopup(false)}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showDeletePopup && (
                <div className="popup">
                    <div className="popup-inner">
                        <h2>Are you sure you want to delete this device?</h2>
                        <button onClick={confirmDelete}>Yes, Delete</button>
                        <button onClick={() => setShowDeletePopup(false)}>Cancel</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;