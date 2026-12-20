import React from "react";

const AdminDashboard = () => {
    const stats = [
        { title: "Total Products", value: "0", icon: "📦" },
        { title: "Total Orders", value: "0", icon: "🛒" },
        { title: "Total Customers", value: "0", icon: "👥" },
        { title: "Total Revenue", value: "Rs. 0", icon: "💰" }
    ];

    return (
        <div style={{
            minHeight: "100vh",
            background: "#f4f6f9",
            padding: "30px"
        }}>

            <h1>NexCart Admin Dashboard</h1>
            <p>Welcome to your store management panel.</p>

            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "20px",
                marginTop: "30px"
            }}>

                {stats.map((item, index) => (
                    <div key={index} style={{
                        background: "white",
                        padding: "25px",
                        borderRadius: "12px",
                        boxShadow: "0 2px 10px rgba(0,0,0,0.08)"
                    }}>
                        <h2>{item.icon}</h2>
                        <h3>{item.title}</h3>
                        <h2>{item.value}</h2>
                    </div>
                ))}

            </div>

        </div>
    );
};

export default AdminDashboard;