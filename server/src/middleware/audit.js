// Ghi log hành động người dùng (create-user, delete-user, reset-password) kèm thời gian và chi tiết
export default function audit(action) {
  return (req, res, next) => {
    const origJson = res.json.bind(res)
    res.json = function (body) {
      console.log(`[AUDIT] ${new Date().toISOString()} | user=${req.user?.id} | action=${action} | body=${JSON.stringify(req.body)} | status=${res.statusCode}`)
      return origJson(body)
    }
    next()
  }
}
