module.exports = {
    apps: [
        {
            name: 'TT-demo',
            script: 'node_modules/next/dist/bin/next',
            args: ['start'],
            max_memory_restart: '512M',
            autorestart: true, // or false if you have a specific reason
            instances: '1',
            watch: false,
            ignore_watch: ['node_modules', 'sql'],
            env: {
                NODE_ENV: 'demo',
                PORT: 13001, // Use dynamic port or fallback to 3001
            },
            env_demo: {
                NODE_ENV: 'development',
                PORT: 13001, // Use dynamic port or fallback to 3001
                NEXT_PUBLIC_BASE_URL:'http://tt-dev.blue-squared.net:14001/api/v1/',
                NEXT_PUBLIC_SOCKET_URL:'http://tt-dev.blue-squared.net:11024'
            }
        },
        {
            name: 'TT-demo-API',
            script: './api/server.js',
            max_memory_restart: '512M',
            autorestart: true,
            instances: "1",
            watch: false,
            ignore_watch: ["./api/node_modules"],
            env: {
                PORT: 14001,
                NODE_ENV: 'demo',
                SOCKET_PORT:11024,
                ORIGIN:'http://tt-dev.blue-squared.net:13001'
            }
        }
    ]
};
