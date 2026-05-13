import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { name, email, message } = await req.json()

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('RESEND_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'onboarding@resend.dev',
        to: 'vibsin74@gmail.com',
        subject: `[포트폴리오] 새 문의: ${name}`,
        html: `
          <div style="font-family:sans-serif;max-width:520px;margin:0 auto;">
            <h2 style="color:#2727e6;margin-bottom:24px;">📬 새 문의가 접수되었습니다</h2>
            <table style="width:100%;border-collapse:collapse;">
              <tr>
                <td style="padding:12px 0;border-bottom:1px solid #eee;font-weight:700;width:80px;">이름</td>
                <td style="padding:12px 0;border-bottom:1px solid #eee;">${name}</td>
              </tr>
              <tr>
                <td style="padding:12px 0;border-bottom:1px solid #eee;font-weight:700;">이메일</td>
                <td style="padding:12px 0;border-bottom:1px solid #eee;">
                  <a href="mailto:${email}" style="color:#2727e6;">${email}</a>
                </td>
              </tr>
              <tr>
                <td style="padding:12px 0;font-weight:700;vertical-align:top;">메시지</td>
                <td style="padding:12px 0;line-height:1.7;">${message.replace(/\n/g, '<br>')}</td>
              </tr>
            </table>
            <p style="margin-top:32px;color:#999;font-size:13px;">
              포트폴리오 사이트 자동 발송 알림
            </p>
          </div>
        `,
      }),
    })

    const data = await res.json()

    return new Response(JSON.stringify({ ok: true, data }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: err.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})
