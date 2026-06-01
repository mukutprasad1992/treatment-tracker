module.exports = {
    apps: [
        {
            name: 'TT-Sprint',
            script: 'node_modules/next/dist/bin/next',
            args: ['start'],
            max_memory_restart: '1G',
            autorestart: true, // or false if you have a specific reason
            instances: '1',
            watch: false,
            ignore_watch: ['node_modules', 'sql'],
            env: {
                NODE_ENV: 'production',
                PORT: 3001, // Use dynamic port or fallback to 3001
               
            },
            env_development: {
                NODE_ENV: 'development',
                PORT: 3001, // Use dynamic port or fallback to 3001
                NEXT_PUBLIC_BASE_URL:'http://tt-dev.blue-squared.net:4001/api/v1/',
                NEXT_PUBLIC_SOCKET_URL:'http://tt-dev.blue-squared.net:1024'
            },
            env_production: {
                NODE_ENV: 'production',
                PORT: 3001, // Use dynamic port or fallback to 3001
                NEXT_PUBLIC_BASE_URL:'http://tt-dev.blue-squared.net:4001/api/v1/',
                NEXT_PUBLIC_SOCKET_URL:'http://tt-dev.blue-squared.net:1024'
            }
        },
        {
            name: 'TT-Sprint-API',
            script: './api/server.js',
            max_memory_restart: '1G',
            autorestart: true,
            instances: "1",
            watch: false,
            ignore_watch: ["./api/node_modules"],
            env: {
                PORT: 4001,
                NODE_ENV: 'sprint',
                SOCKET_PORT:1024,
                ORIGIN:'http://tt-dev.blue-squared.net:3001'
            }
        }
    ]
};
