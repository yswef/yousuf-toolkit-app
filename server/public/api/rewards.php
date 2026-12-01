<?php

declare(strict_types=1);

require dirname(__DIR__, 2) . '/src/bootstrap.php';
$user = current_user();
$db = db();
$action = (string) ($_GET['action'] ?? 'list');

if ($action === 'list') {
    $q = $db->prepare('SELECT t.id,t.title,t.description,t.xp,t.coins,t.kind,(c.task_id IS NOT NULL) AS claimed FROM reward_tasks t LEFT JOIN reward_task_claims c ON c.task_id=t.id AND c.user_id=? WHERE t.active=1 ORDER BY t.id');
    $q->execute([$user['id']]);
    $tasks=$q->fetchAll();
    foreach ($tasks as &$task) $task['claimed']=(bool)$task['claimed'];
    unset($task);
    $leaders = $db->query('SELECT name,xp,points AS coins FROM users ORDER BY xp DESC, points DESC, id ASC LIMIT 50')->fetchAll();
    $verified = $db->prepare('SELECT email_verified FROM users WHERE id=?');
    $verified->execute([$user['id']]);
    respond(['tasks'=>$tasks,'leaders'=>$leaders,'email_verified'=>(bool)$verified->fetchColumn()]);
}
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') fail('use POST',405);
$in = input();
if ($action === 'send_code') {
    $q = $db->prepare('SELECT email,email_verified FROM users WHERE id=?');
    $q->execute([$user['id']]); $row=$q->fetch();
    if (!$row) fail('user not found',404);
    if ((int)$row['email_verified'] === 1) respond(['sent'=>false,'verified'=>true]);
    $last=$db->prepare('SELECT created_at FROM reward_email_codes WHERE user_id=? ORDER BY id DESC LIMIT 1');
    $last->execute([$user['id']]);
    if ((int)($last->fetchColumn() ?: 0) > time()-60) fail('wait before requesting another code',429);
    $code=(string)random_int(100000,999999);
    $insert=$db->prepare('INSERT INTO reward_email_codes(user_id,code_hash,expires_at,created_at) VALUES(?,?,?,?)');
    $insert->execute([$user['id'],password_hash($code,PASSWORD_DEFAULT),time()+600,time()]);
    $codeId=(int)$db->lastInsertId();
    $subject='Y-Dimensions email verification code';
    $body="رمز التحقق الخاص بك هو: $code\n\nينتهي الرمز خلال 10 دقائق. لا تشاركه مع أحد.";
    $headers="Content-Type: text/plain; charset=UTF-8\r\n";
    if (!@mail((string)$row['email'],$subject,$body,$headers)) {
        $db->prepare('DELETE FROM reward_email_codes WHERE id=?')->execute([$codeId]);
        fail('email sending is not configured',503);
    }
    respond(['sent'=>true]);
}
if ($action === 'verify_email') {
    $code=preg_replace('/\D/','',(string)($in['code']??''));
    if (strlen($code)!==6) fail('invalid code',422);
    $db->beginTransaction();
    $q=$db->prepare('SELECT id,code_hash,attempts FROM reward_email_codes WHERE user_id=? AND used_at=0 AND expires_at>? AND attempts<5 ORDER BY id DESC LIMIT 1 FOR UPDATE');
    $q->execute([$user['id'],time()]); $row=$q->fetch();
    if (!$row) { $db->rollBack(); fail('invalid or expired code',422); }
    if (!password_verify($code,(string)$row['code_hash'])) {
        $attempts=(int)$row['attempts']+1;
        $db->prepare('UPDATE reward_email_codes SET attempts=?,used_at=? WHERE id=?')->execute([$attempts,$attempts>=5?time():0,$row['id']]);
        $db->commit();
        fail('invalid or expired code',422);
    }
    $db->prepare('UPDATE users SET email_verified=1 WHERE id=?')->execute([$user['id']]);
    $db->prepare('UPDATE reward_email_codes SET used_at=? WHERE id=?')->execute([time(),$row['id']]);
    $db->commit();
    respond(['verified'=>true]);
}
if ($action === 'claim') {
    $id=preg_replace('/[^a-zA-Z0-9_-]/','',(string)($in['task_id']??''));
    $note=trim(mb_substr((string)($in['note']??''),0,600));
    if ($id==='') fail('task_id required',422);
    $db->beginTransaction();
    try {
        $t=$db->prepare('SELECT id,xp,coins,kind FROM reward_tasks WHERE id=? AND active=1 FOR UPDATE');
        $t->execute([$id]); $task=$t->fetch();
        if (!$task) { $db->rollBack(); fail('task not found',404); }
        if ($task['kind']==='purchase') { $db->rollBack(); fail('purchase verification is not connected yet',409); }
        if ($task['kind']==='license') {
            $license=$db->prepare('SELECT COUNT(*) FROM licenses WHERE user_id=?'); $license->execute([$user['id']]);
            if (!(int)$license->fetchColumn()) { $db->rollBack(); fail('activate your app license first',403); }
        }
        if ($task['kind']==='email') {
            $v=$db->prepare('SELECT email_verified FROM users WHERE id=?'); $v->execute([$user['id']]);
            if (!(int)$v->fetchColumn()) { $db->rollBack(); fail('verify your email first',403); }
        }
        if ($task['kind']==='note' && mb_strlen($note)<8) { $db->rollBack(); fail('please add a useful note (at least 8 characters)',422); }
        $insert=$db->prepare('INSERT INTO reward_task_claims(user_id,task_id,note,claimed_at) VALUES(?,?,?,?)');
        $insert->execute([$user['id'],$id,$note,time()]);
        $xp=(int)$task['xp']; $coins=(int)$task['coins'];
        $u=$db->prepare('UPDATE users SET level=GREATEST(level,FLOOR((xp+?)/100)+1),xp=xp+?,points=points+? WHERE id=?'); $u->execute([$xp,$xp,$coins,$user['id']]);
        $tot=$db->prepare('SELECT points,xp FROM users WHERE id=?'); $tot->execute([$user['id']]); $balance=$tot->fetch();
        $db->commit();
        respond(['claimed'=>true,'xp'=>$xp,'coins'=>$coins,'balance'=>(int)$balance['points'],'total_xp'=>(int)$balance['xp']]);
    } catch (PDOException $e) {
        if ($db->inTransaction()) $db->rollBack();
        if ($e->getCode()==='23000') fail('task already claimed',409);
        fail('task reward failed',500);
    } catch (Throwable $e) {
        if ($db->inTransaction()) $db->rollBack();
        throw $e;
    }
}
fail('unknown action',404);
