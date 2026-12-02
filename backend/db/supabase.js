require('dotenv').config()
const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_KEY

if (!supabaseUrl || !supabaseKey || supabaseKey.includes('paste_your')) {
    console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_KEY in backend/.env')
    console.error('Get them from Supabase → Project Settings → API')
    console.error('Use the service_role key (secret), not the anon/publishable key.')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

module.exports = supabase
