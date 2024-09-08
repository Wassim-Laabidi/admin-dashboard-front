import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Dashboard = () => {
    const [users, setUsers] = useState([]);
    const [devicesWithoutUser, setDevicesWithoutUser] = useState([]);
    const [showWithoutUser, setShowWithoutUser] = useState(false);

    useEffect(() => {
        axios.get('http://iot.mycdncloud.com:3005/users')
            .then(response => {
                setUsers(response.data);
            })
            .catch(error => console.error('Error fetching users:', error));

        axios.get('http://iot.mycdncloud.com:3005/devices/without-user')
            .then(response => {
                setDevicesWithoutUser(response.data);
            })
            .catch(error => console.error('Error fetching devices:', error));
    }, []);

    return (
        <div>
            <h1>Device Dashboard</h1>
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
                <div>
                    <h2>Devices without user</h2>
                    <ul>
                        {devicesWithoutUser.map(device => (
                            <li key={device.device_id}>
                                {device.name} ({device.type})
                            </li>
                        ))}
                    </ul>
                </div>
            ) : (
                <div>
                    {users.length > 0 ? (
                        users.reduce((grouped, currentUser) => {
                            const existingGroup = grouped.find(group => group.user_id === currentUser.user_id);
                            if (existingGroup) {
                                existingGroup.devices.push({ name: currentUser.name, type: currentUser.type });
                            } else {
                                grouped.push({
                                    user_id: currentUser.user_id,
                                    username: currentUser.username,
                                    devices: currentUser.device_id ? [{ name: currentUser.name, type: currentUser.type }] : []
                                });
                            }
                            return grouped;
                        }, []).map(user => (
                            <div key={user.user_id}>
                                <h3>{user.username}</h3>
                                <ul>
                                    {user.devices.map(device => (
                                        <li key={device.name}>
                                            {device.name} ({device.type})
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))
                    ) : <p>Loading...</p>}
                </div>
            )}
        </div>
    );
};

export default Dashboard;
